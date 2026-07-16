from collections import Counter

from fastapi import APIRouter

from app.config import settings
from app.services.hotspot_service import all_hotspots

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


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
        "forecast_peak_time": "8 AM - 11 AM",
        "data_source": highest.get("data_source", "Unknown"),
        "live_data": any(item.get("live_data") for item in hotspots),
    }
