from app.services.data_loader import get_location


SOURCES = [
    "Traffic",
    "Construction Dust",
    "Waste Burning",
    "Industrial Emission",
    "Weather Stagnation",
]


def _clamp(value: float, low: float = 0, high: float = 100) -> float:
    return max(low, min(high, value))


def attribute_record(record: dict) -> dict:
    pm_ratio = record["pm10"] / max(record["pm25"], 1)
    traffic = (
        record["road_density"] * 34
        + (record["no2"] / 100) * 32
        + (14 if record["is_rush_hour"] else 0)
        + (10 if record["is_low_wind"] else 0)
    )
    construction = (
        _clamp((pm_ratio - 1.35) * 38)
        + record["construction_score"] * 36
        + (14 if record["is_dry_weather"] else 0)
        + max(0, 5 - record["wind_speed"]) * 2
    )
    burning = (
        record["fire_count"] * 22
        + (record["pm25"] / 210) * 22
        + (12 if record["hour"] <= 6 or record["hour"] >= 22 else 0)
        + (10 if record["is_low_wind"] else 0)
    )
    industrial = (
        record["industrial_score"] * 42
        + (record["so2"] / 40) * 26
        + (record["no2"] / 100) * 11
        + (11 if record["current_aqi"] > 250 else 0)
    )
    stagnation = (
        (26 if record["is_low_wind"] else 8)
        + max(0, record["humidity"] - 58) * 1.25
        + (record["current_aqi"] / 350) * 28
    )
    raw_scores = {
        "Traffic": traffic,
        "Construction Dust": construction,
        "Waste Burning": burning,
        "Industrial Emission": industrial,
        "Weather Stagnation": stagnation,
    }
    total = sum(raw_scores.values()) or 1
    scores = {source: round(value / total, 3) for source, value in raw_scores.items()}
    primary = max(scores, key=scores.get)
    confidence = round(min(0.93, 0.58 + scores[primary] * 0.9), 2)

    evidence: list[str] = []
    if scores["Traffic"] > 0.18:
        evidence.append("NO2 is elevated and road density is high, indicating traffic-linked emissions.")
    if scores["Construction Dust"] > 0.17:
        evidence.append("PM10/PM2.5 ratio and construction activity suggest a dust contribution.")
    if scores["Waste Burning"] > 0.15:
        evidence.append("Recent fire detections and PM2.5 concentration point to possible waste burning.")
    if scores["Industrial Emission"] > 0.18:
        evidence.append("Industrial activity score and SO2 signal indicate stack or process emissions.")
    if scores["Weather Stagnation"] > 0.17:
        evidence.append("Low wind speed and humidity may trap pollutants near the surface.")

    return {
        "primary_source": primary,
        "confidence": confidence,
        "source_scores": scores,
        "evidence": evidence[:4],
        "pollutant_signals": {
            "pm25": record["pm25"],
            "pm10": record["pm10"],
            "no2": record["no2"],
            "so2": record["so2"],
            "wind_speed": record["wind_speed"],
            "fire_count": record["fire_count"],
            "is_rush_hour": record["is_rush_hour"],
        },
    }


def attribute(grid_id: str) -> dict:
    return attribute_record(get_location(grid_id))
