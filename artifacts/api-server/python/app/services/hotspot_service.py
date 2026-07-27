from app.services.attribution_engine import attribute_record
from app.services.data_loader import aqi_risk_level, load_aqi_records, record_provenance
from app.services.forecast_service import forecast_for_record
from app.services.recommendation_engine import get_recommendations_for_record


def hotspot_record(record: dict) -> dict:
    forecast = forecast_for_record(record)
    attribution = attribute_record(record)
    recommendations = get_recommendations_for_record(record)
    forecast_aqi = max(point["predicted_aqi"] for point in forecast[:12])
    priority = recommendations[0]["priority_score"] if recommendations else int(record["current_aqi"] / 4)
    return {
        "id": record["id"],
        "ward_name": record["ward_name"],
        "lat": record["lat"],
        "lon": record["lon"],
        "current_aqi": int(record["current_aqi"]),
        "forecast_aqi": int(forecast_aqi),
        "risk_level": aqi_risk_level(max(record["current_aqi"], forecast_aqi)),
        "primary_source": attribution["primary_source"],
        "confidence": attribution["confidence"],
        "priority_score": priority,
        "recommended_action": recommendations[0]["action_title"] if recommendations else "Issue public health advisory",
        "data_source": record.get("data_source", "Unknown"),
        "observed_at": record.get("observed_at"),
        "live_data": bool(record.get("live_data", False)),
        "provenance": record_provenance(record),
    }


def all_hotspots() -> list[dict]:
    return sorted([hotspot_record(record) for record in load_aqi_records()], key=lambda item: item["priority_score"], reverse=True)


def hotspot_details(grid_id: str) -> dict:
    for record in load_aqi_records():
        if record["id"] == grid_id:
            return {**record, **hotspot_record(record)}
    from app.services.data_loader import get_location

    return get_location(grid_id)
