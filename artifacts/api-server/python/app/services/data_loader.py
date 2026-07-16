from datetime import datetime, timedelta
from pathlib import Path

import pandas as pd
from fastapi import HTTPException

from app.config import settings
from app.services.realtime_aqi_provider import RealtimeAQIError, fetch_openmeteo_records


_records_cache: dict[str, object] = {"expires_at": None, "records": None}


def _normalize_record(row: dict) -> dict:
    row["lat"] = float(row.pop("latitude"))
    row["lon"] = float(row.pop("longitude"))
    for key in ["is_rush_hour", "is_low_wind", "is_dry_weather"]:
        row[key] = bool(int(row[key]))
    return row


def load_demo_aqi_records() -> list[dict]:
    path = Path(settings.data_dir) / "delhi_demo_aqi.csv"
    df = pd.read_csv(path)
    records = [_normalize_record(record) for record in df.to_dict(orient="records")]
    for record in records:
        record["data_source"] = "Local fallback CSV"
        record["observed_at"] = None
        record["live_data"] = False
    return records


def _enrich_with_tomtom(records: list[dict]) -> list[dict]:
    """Replace road_density with live TomTom congestion ratio (0=free, 1=gridlock)."""
    if not settings.tomtom_enabled:
        return records
    try:
        from app.services.tomtom_traffic import fetch_traffic_scores
        scores = fetch_traffic_scores(records)
        if not scores:
            return records
        for record in records:
            ward_id = record["id"]
            if ward_id in scores:
                record["road_density"] = scores[ward_id]
                record["road_density_source"] = "TomTom Traffic Flow API (live)"
            else:
                record["road_density_source"] = "CSV static fallback"
    except Exception:
        pass
    return records


def _enrich_with_osm(records: list[dict]) -> list[dict]:
    """Replace construction_score and industrial_score with OSM-derived values."""
    if not settings.osm_enrichment_enabled:
        return records
    try:
        from app.services.osm_enricher import fetch_osm_scores
        osm_data = fetch_osm_scores(records)
        if not osm_data:
            return records
        for record in records:
            ward_id = record["id"]
            if ward_id in osm_data:
                entry = osm_data[ward_id]
                record["construction_score"] = entry["construction_score"]
                record["industrial_score"] = entry["industrial_score"]
                record["construction_site_count"] = entry["construction_site_count"]
                record["industrial_area_m2"] = entry["industrial_area_m2"]
                record["construction_source"] = "OpenStreetMap Overpass API"
                record["industrial_source"] = "OpenStreetMap Overpass API"
    except Exception:
        pass
    return records


def load_aqi_records() -> list[dict]:
    expires_at = _records_cache["expires_at"]
    cached = _records_cache["records"]
    if isinstance(expires_at, datetime) and expires_at > datetime.now() and isinstance(cached, list):
        return cached

    # Step 1: base records from CSV
    demo_records = load_demo_aqi_records()

    # Step 2: enrich pollutant readings with Open-Meteo (live AQI)
    records = demo_records
    if settings.realtime_aqi_enabled and settings.aqi_provider == "openmeteo":
        try:
            records = fetch_openmeteo_records(demo_records)
        except (RealtimeAQIError, OSError, TimeoutError, ValueError):
            records = demo_records

    # Step 3: enrich road_density with TomTom live traffic congestion
    records = _enrich_with_tomtom(records)

    # Step 4: enrich construction_score + industrial_score from OSM
    records = _enrich_with_osm(records)

    _records_cache["records"] = records
    _records_cache["expires_at"] = datetime.now() + timedelta(seconds=settings.realtime_cache_seconds)
    return records


def clear_aqi_cache() -> None:
    _records_cache["records"] = None
    _records_cache["expires_at"] = None


def get_location(grid_id: str) -> dict:
    for record in load_aqi_records():
        if record["id"] == grid_id:
            return record
    raise HTTPException(status_code=404, detail=f"Unknown Delhi grid or ward: {grid_id}")


def aqi_risk_level(aqi: int) -> str:
    if aqi <= 50:
        return "Good"
    if aqi <= 100:
        return "Satisfactory"
    if aqi <= 200:
        return "Poor"
    if aqi <= 300:
        return "Very Poor"
    return "Severe"


def population_category(score: float) -> str:
    if score >= 0.82:
        return "Very high vulnerability"
    if score >= 0.68:
        return "High vulnerability"
    if score >= 0.52:
        return "Moderate vulnerability"
    return "Lower vulnerability"
