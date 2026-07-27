from datetime import timedelta

from app.services.clock import city_now
from app.services.data_loader import get_location


def _rush_factor(hour: int) -> float:
    if hour in {7, 8, 9, 18, 19, 20}:
        return 11
    if hour in {6, 10, 17, 21}:
        return 6
    if 12 <= hour <= 15:
        return -8
    return 0


def forecast_for_record(record: dict) -> list[dict]:
    now = city_now().replace(minute=0, second=0, microsecond=0)
    points: list[dict] = []
    baseline = int(record["current_aqi"])
    emissions = (
        record["road_density"] * 6
        + record["industrial_score"] * 5
        + record["construction_score"] * 4
        + record["fire_count"] * 2
    )
    stagnation = max(0, 3.0 - float(record["wind_speed"])) * 4 + max(0, record["humidity"] - 62) * 0.1

    for index in range(24):
        hour = (record["hour"] + index + 1) % 24
        night_burning = 5 if record["fire_count"] > 0 and (hour <= 6 or hour >= 22) else 0
        ventilation = max(0, float(record["wind_speed"]) - 2) * 5
        recovery = index * (1.4 if record["wind_speed"] > 2.5 else 0.6)
        predicted = baseline + emissions + stagnation + _rush_factor(hour) + night_burning - ventilation - recovery
        predicted = int(max(55, min(430, round(predicted))))
        band = int(14 + index * 0.8 + (8 if record["is_low_wind"] else 0))
        points.append(
            {
                "timestamp": (now + timedelta(hours=index + 1)).isoformat(),
                "predicted_aqi": predicted,
                "baseline_aqi": baseline,
                "confidence_low": max(0, predicted - band),
                "confidence_high": predicted + band,
            }
        )
    return points


def get_forecast(grid_id: str) -> list[dict]:
    return forecast_for_record(get_location(grid_id))
