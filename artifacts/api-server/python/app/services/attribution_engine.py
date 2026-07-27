from app.services.data_loader import get_location


SOURCES = [
    "Traffic",
    "Construction Dust",
    "Waste Burning",
    "Industrial Emission",
    "Weather Stagnation",
]


# Absolute reference points, µg/m³ unless noted. CPCB 24-hour standards where
# they exist, WHO 2021 guidance otherwise.
NO2_ELEVATED = 40.0
SO2_ELEVATED = 40.0
PM25_ELEVATED = 60.0
COARSE_DUST_RATIO = 1.8      # PM10/PM2.5 above this leans coarse/crustal
LOW_WIND_MS = 2.0
HIGH_HUMIDITY = 75
BUSY_ROAD_DENSITY = 0.7


def _clamp(value: float, low: float = 0, high: float = 100) -> float:
    return max(low, min(high, value))


def _join_clauses(clauses: list[str]) -> str:
    if len(clauses) == 1:
        return clauses[0]
    return f"{', '.join(clauses[:-1])}, and {clauses[-1]}"


def _build_evidence(record: dict, scores: dict[str, float], pm_ratio: float) -> list[str]:
    """
    Evidence lines are statements of fact about the readings, so each one must
    be justified by the measurement it cites — not merely by a source holding
    the largest share of a normalised score. A share can be the largest while
    every underlying pollutant sits in the normal range.
    """
    evidence: list[str] = []

    if scores["Traffic"] > 0.18:
        signals = []
        if record["no2"] >= NO2_ELEVATED:
            signals.append(f"NO2 is {record['no2']:.0f} µg/m³, above the {NO2_ELEVATED:.0f} µg/m³ reference")
        if record["road_density"] >= BUSY_ROAD_DENSITY:
            signals.append(f"road congestion is {record['road_density']:.2f}")
        if record["is_rush_hour"]:
            signals.append("the reading falls in a rush-hour window")
        if signals:
            evidence.append(f"Traffic-linked emissions: {_join_clauses(signals)}.")

    if scores["Construction Dust"] > 0.17:
        signals = []
        if pm_ratio >= COARSE_DUST_RATIO:
            signals.append(f"the PM10/PM2.5 ratio is {pm_ratio:.2f}, indicating coarse dust")
        if record["construction_score"] >= 0.3:
            signals.append(f"the construction activity score is {record['construction_score']:.2f}")
        if record["is_dry_weather"]:
            signals.append("conditions are dry, which keeps dust airborne")
        if signals:
            evidence.append(f"Construction dust: {_join_clauses(signals)}.")

    if scores["Waste Burning"] > 0.15:
        signals = []
        if record["fire_count"] > 0:
            signals.append(f"{record['fire_count']} fire detection(s) on record for this ward")
        if record["pm25"] >= PM25_ELEVATED:
            signals.append(f"PM2.5 is {record['pm25']:.0f} µg/m³, above the {PM25_ELEVATED:.0f} µg/m³ standard")
        if record["hour"] <= 6 or record["hour"] >= 22:
            signals.append("burning is most common in the current night window")
        if signals:
            evidence.append(f"Waste burning: {_join_clauses(signals)}.")

    if scores["Industrial Emission"] > 0.18:
        signals = []
        if record["so2"] >= SO2_ELEVATED:
            signals.append(f"SO2 is {record['so2']:.0f} µg/m³, above the {SO2_ELEVATED:.0f} µg/m³ reference")
        if record["industrial_score"] >= 0.3:
            signals.append(f"the industrial land-use score is {record['industrial_score']:.2f}")
        if signals:
            evidence.append(f"Industrial emissions: {_join_clauses(signals)}.")

    if scores["Weather Stagnation"] > 0.17:
        signals = []
        if record["wind_speed"] < LOW_WIND_MS:
            signals.append(f"wind speed is {record['wind_speed']:.1f} m/s, too low to disperse pollutants")
        if record["humidity"] >= HIGH_HUMIDITY:
            signals.append(f"humidity is {record['humidity']}%, which aids particle growth")
        if signals:
            evidence.append(f"Weather stagnation: {_join_clauses(signals)}.")

    if not evidence:
        evidence.append(
            "No individual pollutant exceeds its reference level; attribution reflects "
            "relative share only and should be treated as low-confidence."
        )
    return evidence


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

    evidence = _build_evidence(record, scores, pm_ratio)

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
