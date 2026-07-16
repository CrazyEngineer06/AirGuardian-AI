"""
Construction and industrial scores from OpenStreetMap via the Overpass API.
Free, no API key required.

- construction_score: count of active construction sites within 1,500 m, normalised 0–1
- industrial_score:   area of industrial landuse within 2,000 m, normalised 0–1
Both are refreshed once per day.
"""
from __future__ import annotations

import json
import math
from datetime import datetime, timedelta
from urllib.parse import quote
from urllib.request import urlopen

OVERPASS_URL = "https://overpass-api.de/api/interpreter"
CONSTRUCTION_RADIUS_M = 1500
INDUSTRIAL_RADIUS_M = 2000
CACHE_HOURS = 24

# Normalisation caps (tuned for Delhi density)
MAX_CONSTRUCTION_SITES = 20      # ≥20 sites → score of 1.0
MAX_INDUSTRIAL_AREA_M2 = 3_000_000  # ≥3 km² → score of 1.0

_cache: dict = {"expires_at": None, "data": {}}


# ---------------------------------------------------------------------------
# Geometry helpers
# ---------------------------------------------------------------------------

def _haversine_m(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    R = 6_371_000
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return 2 * R * math.asin(math.sqrt(a))


def _polygon_area_m2(nodes: list[dict]) -> float:
    """Shoelace formula on lat/lon converted to metres (approximate)."""
    if len(nodes) < 3:
        return 0.0
    lat0 = nodes[0]["lat"]
    lon0 = nodes[0]["lon"]
    DEG_LAT = 111_320
    DEG_LON = 111_320 * math.cos(math.radians(lat0))
    xs = [(n["lon"] - lon0) * DEG_LON for n in nodes]
    ys = [(n["lat"] - lat0) * DEG_LAT for n in nodes]
    n = len(xs)
    area = abs(sum(xs[i] * ys[(i + 1) % n] - xs[(i + 1) % n] * ys[i] for i in range(n))) / 2
    return area


# ---------------------------------------------------------------------------
# Overpass queries
# ---------------------------------------------------------------------------

def _overpass_query(ql: str, timeout: int = 20) -> dict:
    data = quote(ql)
    with urlopen(f"{OVERPASS_URL}?data={data}", timeout=timeout) as resp:
        return json.loads(resp.read().decode())


def _construction_count(lat: float, lon: float) -> int:
    ql = (
        f"[out:json][timeout:15];"
        f"("
        f'way["building"="construction"](around:{CONSTRUCTION_RADIUS_M},{lat},{lon});'
        f'way["landuse"="construction"](around:{CONSTRUCTION_RADIUS_M},{lat},{lon});'
        f'node["barrier"="construction"](around:{CONSTRUCTION_RADIUS_M},{lat},{lon});'
        f");"
        f"out count;"
    )
    try:
        result = _overpass_query(ql)
        return int(result.get("elements", [{}])[0].get("tags", {}).get("total", 0))
    except Exception:
        return 0


def _industrial_area_m2(lat: float, lon: float) -> float:
    ql = (
        f"[out:json][timeout:15];"
        f"("
        f'way["landuse"="industrial"](around:{INDUSTRIAL_RADIUS_M},{lat},{lon});'
        f");"
        f"out geom;"
    )
    try:
        result = _overpass_query(ql, timeout=20)
        total = 0.0
        for element in result.get("elements", []):
            geom = element.get("geometry", [])
            total += _polygon_area_m2(geom)
        return total
    except Exception:
        return 0.0


# ---------------------------------------------------------------------------
# Public interface
# ---------------------------------------------------------------------------

def fetch_osm_scores(records: list[dict]) -> dict[str, dict]:
    """
    Returns {ward_id: {"construction_score": float, "industrial_score": float}}.
    Cached for CACHE_HOURS.
    """
    expires_at = _cache["expires_at"]
    if (
        isinstance(expires_at, datetime)
        and expires_at > datetime.now()
        and _cache["data"]
    ):
        return _cache["data"]

    data: dict[str, dict] = {}
    for record in records:
        ward_id = record["id"]
        lat, lon = record["lat"], record["lon"]

        construction_count = _construction_count(lat, lon)
        industrial_area = _industrial_area_m2(lat, lon)

        construction_score = round(min(1.0, construction_count / MAX_CONSTRUCTION_SITES), 3)
        industrial_score = round(min(1.0, industrial_area / MAX_INDUSTRIAL_AREA_M2), 3)

        data[ward_id] = {
            "construction_score": construction_score,
            "industrial_score": industrial_score,
            "construction_site_count": construction_count,
            "industrial_area_m2": round(industrial_area),
        }

    _cache["data"] = data
    _cache["expires_at"] = datetime.now() + timedelta(hours=CACHE_HOURS)
    return data
