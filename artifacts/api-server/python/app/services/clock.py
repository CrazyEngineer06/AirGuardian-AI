"""
City-local time helpers.

Every hour-of-day decision in this app (rush hour, night burning, forecast
timestamps) is about Delhi, not about wherever the server happens to run.
Using a naive datetime.now() puts these 5.5 hours out on any UTC host.
"""
from __future__ import annotations

from datetime import datetime
from zoneinfo import ZoneInfo

CITY_TZ = ZoneInfo("Asia/Kolkata")


def city_now() -> datetime:
    """Current time in the city's timezone (Asia/Kolkata)."""
    return datetime.now(CITY_TZ)


def city_hour() -> int:
    """Current hour-of-day (0-23) in the city's timezone."""
    return city_now().hour
