"""
Live road congestion scores from TomTom Traffic Flow API.
Updates every 15 minutes. Returns congestion ratio 0.0 (free flow) → 1.0 (gridlock).
"""
from __future__ import annotations

import json
import os
from datetime import datetime, timedelta
from urllib.parse import urlencode
from urllib.request import urlopen

TOMTOM_FLOW_URL = "https://api.tomtom.com/traffic/services/4/flowSegmentData/absolute/10/json"
CACHE_MINUTES = 15

_cache: dict = {"expires_at": None, "scores": {}}


def _api_key() -> str:
    return os.getenv("TOMTOM_API_KEY", "")


def _fetch_congestion(lat: float, lon: float, api_key: str) -> float | None:
    """Return congestion ratio for a lat/lon. None on any failure."""
    params = {
        "point": f"{lat},{lon}",
        "key": api_key,
        "unit": "KMPH",
    }
    query = urlencode(params)
    try:
        with urlopen(f"{TOMTOM_FLOW_URL}?{query}", timeout=8) as resp:
            data = json.loads(resp.read().decode())
        flow = data.get("flowSegmentData", {})
        current = float(flow.get("currentSpeed", 0))
        free_flow = float(flow.get("freeFlowSpeed", 1))
        if free_flow <= 0:
            return None
        # congestion: 0.0 = fully free, 1.0 = fully stopped
        congestion = 1.0 - min(1.0, current / free_flow)
        return round(congestion, 3)
    except Exception:
        return None


def fetch_traffic_scores(records: list[dict]) -> dict[str, float]:
    """
    Returns {ward_id: road_density} where road_density is live congestion 0–1.
    Falls back to the ward's static CSV value if the API call fails.
    Cached for CACHE_MINUTES.
    """
    expires_at = _cache["expires_at"]
    if (
        isinstance(expires_at, datetime)
        and expires_at > datetime.now()
        and _cache["scores"]
    ):
        return _cache["scores"]

    api_key = _api_key()
    if not api_key:
        return {}

    scores: dict[str, float] = {}
    for record in records:
        result = _fetch_congestion(record["lat"], record["lon"], api_key)
        if result is not None:
            scores[record["id"]] = result

    _cache["scores"] = scores
    _cache["expires_at"] = datetime.now() + timedelta(minutes=CACHE_MINUTES)
    return scores
