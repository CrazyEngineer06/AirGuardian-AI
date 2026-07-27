from pathlib import Path
import os

from pydantic import BaseModel


class Settings(BaseModel):
    app_name: str = "AirGuardian AI"
    city_name: str = "Delhi"
    data_dir: Path = Path(__file__).resolve().parent / "data"
    cors_origins: list[str] = ["*"]

    # Open-Meteo (real-time AQI)
    realtime_aqi_enabled: bool = os.getenv("REALTIME_AQI_ENABLED", "true").lower() == "true"
    realtime_cache_seconds: int = int(os.getenv("REALTIME_CACHE_SECONDS", "600"))
    # Shorter TTL when a fetch failed, so the app recovers quickly instead of
    # serving the static CSV baseline for a full live cache period.
    fallback_cache_seconds: int = int(os.getenv("FALLBACK_CACHE_SECONDS", "60"))
    aqi_provider: str = os.getenv("AQI_PROVIDER", "openmeteo")
    open_meteo_air_url: str = "https://air-quality-api.open-meteo.com/v1/air-quality"
    open_meteo_weather_url: str = "https://api.open-meteo.com/v1/forecast"

    # TomTom (real-time traffic congestion → road_density)
    tomtom_api_key: str = os.getenv("TOMTOM_API_KEY", "")
    tomtom_enabled: bool = bool(os.getenv("TOMTOM_API_KEY", ""))

    # OSM Overpass (construction + industrial scores) — no key needed
    osm_enrichment_enabled: bool = os.getenv("OSM_ENRICHMENT_ENABLED", "true").lower() == "true"


settings = Settings()
