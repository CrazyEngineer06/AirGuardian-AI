from app.services.attribution_engine import attribute_record
from app.services.data_loader import get_location, population_category
from app.services.forecast_service import forecast_for_record


ACTION_EFFECTIVENESS = {
    "restrict_diesel_trucks": 0.12,
    "signal_optimization": 0.06,
    "public_transport_advisory": 0.04,
    "water_sprinkling": 0.08,
    "inspect_construction": 0.09,
    "pause_construction": 0.14,
    "dispatch_field_team": 0.16,
    "remove_waste_burning": 0.18,
    "night_patrol": 0.11,
    "industrial_inspection": 0.10,
    "verify_compliance_logs": 0.07,
    "temporary_emission_notice": 0.13,
    "public_health_advisory": 0.02,
    "citywide_high_emission_restriction": 0.15,
    "coordinate_city_alert": 0.05,
}


def _weather_adjustment(wind_speed: float) -> float:
    if wind_speed < 2:
        return 1.10
    if wind_speed <= 6:
        return 1.00
    return 0.80


def simulate(grid_id: str, action_id: str, duration_hours: int) -> dict:
    record = get_location(grid_id)
    attribution = attribute_record(record)
    forecast = forecast_for_record(record)
    window = forecast[: max(1, min(duration_hours, len(forecast)))]
    forecast_aqi = max(point["predicted_aqi"] for point in window)
    effectiveness = ACTION_EFFECTIVENESS.get(action_id, 0.05)
    reduction = int(round(forecast_aqi * attribution["confidence"] * effectiveness * _weather_adjustment(record["wind_speed"])))
    after = max(0, forecast_aqi - reduction)
    return {
        "current_aqi": int(record["current_aqi"]),
        "forecast_aqi": int(forecast_aqi),
        "after_action_aqi": int(after),
        "expected_reduction": reduction,
        "confidence": round(min(0.9, attribution["confidence"] * (0.94 if duration_hours <= 6 else 0.84)), 2),
        "reason": f"{attribution['primary_source']} is the leading source; expected impact reflects source confidence, action effectiveness, and local wind conditions.",
        "affected_population_category": population_category(record["population_risk_score"]),
    }
