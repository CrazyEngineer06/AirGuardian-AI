from __future__ import annotations

import json
import time
from typing import Any
from urllib.parse import urlencode
from urllib.request import urlopen

from app.config import settings
from app.services.clock import city_hour


AIR_CURRENT_FIELDS = [
    "us_aqi",
    "pm10",
    "pm2_5",
    "carbon_monoxide",
    "nitrogen_dioxide",
    "sulphur_dioxide",
    "ozone",
]

WEATHER_CURRENT_FIELDS = [
    "temperature_2m",
    "relative_humidity_2m",
    "wind_speed_10m",
    "wind_direction_10m",
]


class RealtimeAQIError(RuntimeError):
    pass


FETCH_ATTEMPTS = 3
# Upstream TLS drops arrive in bursts lasting a couple of seconds, so retries
# spaced under a second tend to fail together. Worst case here is ~4.5 s of
# waiting before the caller gives up and serves the labelled CSV baseline.
RETRY_BACKOFF_SECONDS = 1.5


def _fetch_json(url: str, params: dict[str, str], timeout_seconds: int = 12) -> Any:
    """
    GET with a small retry. Open-Meteo intermittently drops the TLS handshake
    (SSL: UNEXPECTED_EOF_WHILE_READING); without a retry a single blip demotes
    the whole app to the static CSV baseline for a full cache period.
    """
    query = urlencode(params)
    last_error: Exception | None = None
    for attempt in range(FETCH_ATTEMPTS):
        try:
            with urlopen(f"{url}?{query}", timeout=timeout_seconds) as response:
                return json.loads(response.read().decode("utf-8"))
        except (OSError, ValueError) as error:
            last_error = error
            if attempt < FETCH_ATTEMPTS - 1:
                time.sleep(RETRY_BACKOFF_SECONDS * (attempt + 1))
    raise RealtimeAQIError(f"Open-Meteo request failed after {FETCH_ATTEMPTS} attempts: {last_error}")


def _as_response_list(payload: Any) -> list[dict]:
    if isinstance(payload, list):
        return payload
    if isinstance(payload, dict):
        return [payload]
    raise RealtimeAQIError("Unexpected Open-Meteo response shape")


def _current_value(payload: dict, key: str, default: float | int) -> float | int:
    value = payload.get("current", {}).get(key)
    if value is None:
        return default
    return value


def fetch_openmeteo_records(base_records: list[dict]) -> list[dict]:
    if not base_records:
        return []

    latitudes = ",".join(str(record["lat"]) for record in base_records)
    longitudes = ",".join(str(record["lon"]) for record in base_records)
    common = {
        "latitude": latitudes,
        "longitude": longitudes,
        "timezone": "Asia/Kolkata",
    }
    air_payload = _fetch_json(
        settings.open_meteo_air_url,
        {
            **common,
            "current": ",".join(AIR_CURRENT_FIELDS),
        },
    )
    weather_payload = _fetch_json(
        settings.open_meteo_weather_url,
        {
            **common,
            "current": ",".join(WEATHER_CURRENT_FIELDS),
        },
    )

    air_items = _as_response_list(air_payload)
    weather_items = _as_response_list(weather_payload)
    if len(air_items) != len(base_records) or len(weather_items) != len(base_records):
        raise RealtimeAQIError("Open-Meteo returned an unexpected number of locations")

    now_hour = city_hour()
    records: list[dict] = []
    for index, base in enumerate(base_records):
        air = air_items[index]
        weather = weather_items[index]
        wind_speed = float(_current_value(weather, "wind_speed_10m", base["wind_speed"]))
        humidity = int(round(float(_current_value(weather, "relative_humidity_2m", base["humidity"]))))
        hour = now_hour
        live = {
            **base,
            "current_aqi": int(round(float(_current_value(air, "us_aqi", base["current_aqi"])))),
            "pm25": round(float(_current_value(air, "pm2_5", base["pm25"])), 1),
            "pm10": round(float(_current_value(air, "pm10", base["pm10"])), 1),
            "no2": round(float(_current_value(air, "nitrogen_dioxide", base["no2"])), 1),
            "so2": round(float(_current_value(air, "sulphur_dioxide", base["so2"])), 1),
            "co": round(float(_current_value(air, "carbon_monoxide", base["co"] * 1000)) / 1000, 2),
            "o3": round(float(_current_value(air, "ozone", base["o3"])), 1),
            "temperature": round(float(_current_value(weather, "temperature_2m", base["temperature"])), 1),
            "humidity": humidity,
            "wind_speed": round(wind_speed, 1),
            "wind_direction": int(round(float(_current_value(weather, "wind_direction_10m", base["wind_direction"])))),
            "hour": hour,
            "is_rush_hour": hour in {7, 8, 9, 18, 19, 20},
            "is_low_wind": wind_speed < 2,
            "is_dry_weather": humidity < 65,
            "data_source": "Open-Meteo Air Quality API",
            "observed_at": air.get("current", {}).get("time") or weather.get("current", {}).get("time"),
            "live_data": True,
        }
        records.append(live)

    return records
