from app.services.advisory_engine import generate_advisory
from app.services.attribution_engine import attribute_record
from app.services.data_loader import aqi_risk_level, get_location
from app.services.forecast_service import forecast_for_record
from app.services.recommendation_engine import get_recommendations_for_record


def generate_report(grid_id: str) -> dict:
    record = get_location(grid_id)
    forecast = forecast_for_record(record)
    attribution = attribute_record(record)
    recommendation = get_recommendations_for_record(record)[0]
    peak = max(forecast, key=lambda item: item["predicted_aqi"])
    advisory = generate_advisory(grid_id, "English")
    issue = f"{record['ward_name']} is projected to reach AQI {peak['predicted_aqi']} within the next 24 hours."
    return {
        "ward": record["ward_name"],
        "issue": issue,
        "current_aqi": int(record["current_aqi"]),
        "forecast_aqi": int(peak["predicted_aqi"]),
        "risk_level": aqi_risk_level(peak["predicted_aqi"]),
        "likely_source": attribution["primary_source"],
        "confidence": attribution["confidence"],
        "evidence_bullets": attribution["evidence"],
        "recommended_action": recommendation["action_title"],
        "expected_impact": recommendation["expected_reduction"],
        "best_time_window": recommendation["best_time_window"],
        "citizen_advisory": advisory["advisory"],
    }
