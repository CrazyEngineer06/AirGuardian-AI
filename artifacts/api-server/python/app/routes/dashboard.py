from collections import Counter
from datetime import datetime

from fastapi import APIRouter

from app.config import settings
from app.services.clock import city_now
from app.services.data_loader import get_location, record_provenance
from app.services.forecast_service import forecast_for_record
from app.services.hotspot_service import all_hotspots

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


def _peak_window(worst_ward_id: str) -> str:
    """Actual peak window for the highest-priority ward's 24-hour forecast."""
    forecast = forecast_for_record(get_location(worst_ward_id))
    if not forecast:
        return "Unavailable"
    peak = max(forecast, key=lambda point: point["predicted_aqi"])
    start = datetime.fromisoformat(peak["timestamp"])
    end = start.replace(hour=(start.hour + 3) % 24)
    return f"{start.strftime('%I %p').lstrip('0')} - {end.strftime('%I %p').lstrip('0')}"


@router.get("/summary")
def dashboard_summary() -> dict:
    hotspots = all_hotspots()
    average_aqi = round(sum(item["current_aqi"] for item in hotspots) / len(hotspots))
    high_priority = [item for item in hotspots if item["forecast_aqi"] >= 200]
    dominant = Counter(item["primary_source"] for item in hotspots).most_common(1)[0][0]
    highest = max(hotspots, key=lambda item: item["priority_score"])
    return {
        "city": settings.city_name,
        "average_aqi": average_aqi,
        "hotspots": len(high_priority),
        "highest_risk_ward": highest["ward_name"],
        "dominant_source": dominant,
        "active_alerts": len([item for item in hotspots if item["risk_level"] in {"Very Poor", "Severe"}]),
        "forecast_peak_time": _peak_window(highest["id"]),
        "data_source": highest.get("data_source", "Unknown"),
        "live_data": any(item.get("live_data") for item in hotspots),
        "generated_at": city_now().isoformat(),
        "provenance": record_provenance(get_location(highest["id"])),
    }
