from pydantic import BaseModel


class ForecastPoint(BaseModel):
    timestamp: str
    predicted_aqi: int
    baseline_aqi: int
    confidence_low: int
    confidence_high: int
