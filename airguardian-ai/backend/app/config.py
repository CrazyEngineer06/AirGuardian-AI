from pathlib import Path
import os

from pydantic import BaseModel


class Settings(BaseModel):
    app_name: str = "AirGuardian AI"
    city_name: str = "Delhi"
    data_dir: Path = Path(__file__).resolve().parent / "data"
    cors_origins: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]
    realtime_aqi_enabled: bool = os.getenv("REALTIME_AQI_ENABLED", "true").lower() == "true"
    realtime_cache_seconds: int = int(os.getenv("REALTIME_CACHE_SECONDS", "600"))
    aqi_provider: str = os.getenv("AQI_PROVIDER", "openmeteo")
    open_meteo_air_url: str = "https://air-quality-api.open-meteo.com/v1/air-quality"
    open_meteo_weather_url: str = "https://api.open-meteo.com/v1/forecast"


settings = Settings()
