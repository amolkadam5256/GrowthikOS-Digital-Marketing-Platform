"""Where a login comes from, as a town. Exact positions and addresses are never kept.

Two sources, never mixed up on the screen:
- "ip": a guess from the internet address, only when GEOIP_DATABASE names a city database file.
- "browser": the person pressed "Share my place". The position is turned into the nearest town and thrown away.
"""

from __future__ import annotations

import csv
import ipaddress
import logging
import math
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

from app.core.config import get_settings

logger = logging.getLogger(__name__)

CITIES = Path(__file__).resolve().parent.parent / "data" / "indian_cities.csv"
FARTHEST_KM = 75  # Farther from every known town than this, a name would mislead.


@dataclass(frozen=True)
class Place:
    label: str  # Pune, Maharashtra, India
    region: str  # Maharashtra, India
    source: str  # ip or browser
    accuracy_km: int | None


@lru_cache
def _cities() -> list[tuple[str, str, float, float]]:
    with CITIES.open(encoding="utf-8") as file:
        rows = csv.DictReader(line for line in file if not line.startswith("#"))
        return [(r["city"], r["region"], float(r["latitude"]), float(r["longitude"])) for r in rows]


def _distance_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    a, b = math.radians(lat1), math.radians(lat2)
    half = math.sin((b - a) / 2) ** 2 + math.cos(a) * math.cos(b) * math.sin(math.radians(lon2 - lon1) / 2) ** 2
    return 12742 * math.asin(math.sqrt(min(1.0, half)))


def nearest_town(latitude: float, longitude: float, accuracy_m: float) -> Place | None:
    km, city, region = min((_distance_km(latitude, longitude, lat, lon), city, region) for city, region, lat, lon in _cities())
    if km > FARTHEST_KM:
        return None
    area = f"{region}, India"
    return Place(area if city == region else f"{city}, {area}", area, "browser", math.ceil(km + accuracy_m / 1000) or 1)


@lru_cache
def _reader():
    path = get_settings().GEOIP_DATABASE
    if not path:
        return None
    try:
        import maxminddb  # Only needed on servers that have a database file.

        return maxminddb.open_database(path)
    except (ImportError, OSError, ValueError) as exc:
        logger.error("GEOIP_DATABASE cannot be used: %s", type(exc).__name__)
        return None


def place_of_ip(ip: str) -> Place | None:
    """Town for an internet address, or None. Reads a local file, so nobody else learns the address."""
    reader = _reader()
    try:
        if reader is None or not ipaddress.ip_address(ip).is_global:
            return None
        found = reader.get(ip) or {}
    except ValueError:
        return None

    def name(part: dict | None) -> str:
        return ((part or {}).get("names") or {}).get("en", "")

    area = [part for part in (name((found.get("subdivisions") or [None])[0]), name(found.get("country"))) if part]
    if not area:
        return None
    city = name(found.get("city"))
    radius = (found.get("location") or {}).get("accuracy_radius")
    return Place(", ".join([city, *area] if city else area)[:255], ", ".join(area)[:200], "ip", radius)
