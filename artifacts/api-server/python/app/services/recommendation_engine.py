from app.services.attribution_engine import attribute_record
from app.services.data_loader import get_location
from app.services.forecast_service import forecast_for_record


ACTION_LIBRARY = {
    "Traffic": [
        ("restrict_diesel_trucks", "Restrict diesel truck movement during peak hours", "Issue a three-hour restriction on heavy diesel vehicles near the hotspot corridor.", 0.12, "Medium", "8 AM - 11 AM"),
        ("signal_optimization", "Optimize traffic signals near hotspot corridor", "Prioritize smoother flow at congested junctions to cut idling emissions.", 0.06, "High", "Current peak window"),
        ("public_transport_advisory", "Increase public transport frequency advisory", "Coordinate extra buses and rider messaging toward metro/bus alternatives.", 0.04, "Medium", "Evening commute"),
    ],
    "Construction Dust": [
        ("inspect_construction", "Inspect active construction clusters", "Send inspectors to high-dust sites and verify on-site mitigation.", 0.09, "High", "Next 2 hours"),
        ("water_sprinkling", "Mandate water sprinkling", "Require water sprinkling on unpaved and material handling surfaces.", 0.08, "High", "Dry afternoon"),
        ("pause_construction", "Pause dust-heavy activity during low-wind window", "Temporarily pause cutting, debris handling, and uncovered transport.", 0.14, "Medium", "Low-wind period"),
    ],
    "Waste Burning": [
        ("dispatch_field_team", "Dispatch municipal field team", "Send ward enforcement team to verify and remove active burning sources.", 0.16, "High", "Immediate"),
        ("remove_waste_burning", "Inspect open burning hotspots", "Inspect reported fire detections and clear waste accumulation points.", 0.18, "High", "Night and early morning"),
        ("night_patrol", "Increase night patrol in hotspot zone", "Run targeted patrols where repeated low-light burning is likely.", 0.11, "Medium", "10 PM - 6 AM"),
    ],
    "Industrial Emission": [
        ("industrial_inspection", "Inspect industrial stack emissions", "Verify stack controls and visible emissions near the industrial cluster.", 0.10, "Medium", "Next shift change"),
        ("verify_compliance_logs", "Verify compliance logs", "Request CEMS, fuel, and maintenance logs for anomalous emission windows.", 0.07, "Medium", "Business hours"),
        ("temporary_emission_notice", "Temporary emission reduction notice", "Issue a temporary low-load notice for high-emitting units.", 0.13, "Low", "Stagnant hours"),
    ],
    "Weather Stagnation": [
        ("public_health_advisory", "Issue public health advisory", "Warn vulnerable residents and reduce outdoor exposure during the peak window.", 0.02, "High", "Before peak AQI"),
        ("citywide_high_emission_restriction", "Restrict high-emission activities during stagnant hours", "Coordinate restrictions on diesel generators, burning, and dust-heavy work.", 0.15, "Medium", "Low-wind window"),
        ("coordinate_city_alert", "Coordinate city-wide alert", "Trigger interdepartmental AQI escalation across traffic, health, and ward teams.", 0.05, "High", "Next 24 hours"),
    ],
}


def _priority(record: dict, confidence: float, impact: float, feasibility: str) -> int:
    severity = min(1, record["current_aqi"] / 350)
    feasibility_score = {"High": 0.9, "Medium": 0.68, "Low": 0.48}[feasibility]
    score = (
        0.30 * severity
        + 0.25 * confidence
        + 0.20 * record["population_risk_score"]
        + 0.15 * min(1, impact / 0.18)
        + 0.10 * feasibility_score
    )
    return int(round(score * 100))


def get_recommendations_for_record(record: dict) -> list[dict]:
    attribution = attribute_record(record)
    primary = attribution["primary_source"]
    candidates = ACTION_LIBRARY[primary] + ACTION_LIBRARY["Weather Stagnation"][:1]
    forecast_peak = max(point["predicted_aqi"] for point in forecast_for_record(record)[:12])
    recommendations: list[dict] = []
    for action_id, title, description, impact, feasibility, window in candidates:
        expected = int(round(forecast_peak * attribution["confidence"] * impact))
        recommendations.append(
            {
                "action_id": action_id,
                "action_title": title,
                "description": description,
                "priority_score": _priority(record, attribution["confidence"], impact, feasibility),
                "expected_reduction": expected,
                "feasibility": feasibility,
                "confidence": attribution["confidence"],
                "evidence": attribution["evidence"][:2],
                "best_time_window": window,
            }
        )
    return sorted(recommendations, key=lambda item: item["priority_score"], reverse=True)


def get_recommendations(grid_id: str) -> list[dict]:
    return get_recommendations_for_record(get_location(grid_id))
