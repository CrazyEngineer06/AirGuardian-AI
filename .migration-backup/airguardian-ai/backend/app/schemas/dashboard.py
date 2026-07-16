from pydantic import BaseModel


class DashboardSummary(BaseModel):
    city: str
    average_aqi: int
    hotspots: int
    highest_risk_ward: str
    dominant_source: str
    active_alerts: int
    forecast_peak_time: str
