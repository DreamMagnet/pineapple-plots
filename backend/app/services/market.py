"""Kerala mandi rates for pineapple from the Government of India's Agmarknet feed on data.gov.in.

Needs a free API key (register at https://data.gov.in, then "My Account > Generate API key")
in DATA_GOV_API_KEY. Prices come per quintal (100 kg) and are converted to per kg.
Vazhakulam is not an Agmarknet market, so these are nearby Kerala mandis; the farmer's own
Vazhakulam rate is still typed into the price diary.
"""

import time
from datetime import datetime

import httpx

from app.core.config import get_settings

RESOURCE = "9ef84268-d588-465a-a308-a864a43d0070"  # Current Daily Price of Various Commodities (Mandi)
URL = f"https://api.data.gov.in/resource/{RESOURCE}"
CACHE_SECONDS = 3 * 3600

_cache: dict[str, tuple[float, dict]] = {}


def _per_kg(v) -> float | None:
    try:
        return round(float(v) / 100, 1)
    except (TypeError, ValueError):
        return None


def parse_records(records: list[dict]) -> list[dict]:
    rows = []
    for r in records:
        try:
            day = datetime.strptime(r["arrival_date"], "%d/%m/%Y").date().isoformat()
        except (KeyError, ValueError):
            day = None
        rows.append({
            "market": r.get("market", ""), "district": r.get("district", ""), "variety": r.get("variety", ""),
            "date": day, "min": _per_kg(r.get("min_price")), "max": _per_kg(r.get("max_price")),
            "modal": _per_kg(r.get("modal_price")),
        })
    return sorted((r for r in rows if r["modal"]), key=lambda r: (r["date"] or "", r["modal"]), reverse=True)


def kerala_pineapple() -> dict:
    key = get_settings().data_gov_api_key
    if not key:
        return {"configured": False, "rows": []}
    hit = _cache.get("kerala")
    if hit and time.time() - hit[0] < CACHE_SECONDS:
        return hit[1]
    params = {"api-key": key, "format": "json", "limit": 100,
              "filters[state.keyword]": "Kerala", "filters[commodity]": "Pineapple"}
    r = httpx.get(URL, params=params, timeout=15)
    r.raise_for_status()
    data = {"configured": True, "rows": parse_records(r.json().get("records", []))}
    _cache["kerala"] = (time.time(), data)
    return data
