"""7-day forecast from Open-Meteo (free, no key), cached in memory for an hour per location."""

import time

import httpx

_CACHE: dict[str, tuple[float, dict]] = {}
_TTL = 3600
URL = "https://api.open-meteo.com/v1/forecast"


def forecast(lat: float, lng: float) -> dict:
    key = f"{lat:.2f},{lng:.2f}"
    hit = _CACHE.get(key)
    if hit and time.time() - hit[0] < _TTL:
        return hit[1]
    params = {"latitude": lat, "longitude": lng, "timezone": "auto", "forecast_days": 7,
              "daily": "temperature_2m_max,precipitation_probability_max", "current": "temperature_2m"}
    r = httpx.get(URL, params=params, timeout=10)
    r.raise_for_status()
    j = r.json()
    data = {
        "now": j.get("current", {}).get("temperature_2m"),
        "days": [{"date": d, "max": mx, "rain": rain} for d, mx, rain in zip(
            j["daily"]["time"], j["daily"]["temperature_2m_max"],
            j["daily"]["precipitation_probability_max"], strict=True)],
    }
    _CACHE[key] = (time.time(), data)
    return data
