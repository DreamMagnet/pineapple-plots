"""Farming and pineapple news from Google News RSS (free, no key), cached for 30 minutes.

Each topic runs a few searches; results are merged, de-duplicated by title and sorted newest first.
"""

import re
import time
import xml.etree.ElementTree as ET
from dataclasses import asdict, dataclass
from datetime import UTC, datetime
from email.utils import parsedate_to_datetime
from urllib.parse import urlencode

import httpx

RSS_URL = "https://news.google.com/rss/search"
CACHE_SECONDS = 30 * 60

TOPICS: dict[str, dict[str, list[str]]] = {
    "pineapple": {
        "en": ["Vazhakulam pineapple", "pineapple price Kerala", "pineapple farmers India"],
        "ml": ["പൈനാപ്പിൾ", "കൈതച്ചക്ക വില", "വാഴക്കുളം പൈനാപ്പിൾ"],
    },
    "farming": {
        "en": ["Kerala agriculture farmers", "Krishi Bhavan scheme Kerala", "India farmers scheme subsidy"],
        "ml": ["കൃഷി കേരളം", "കർഷകർ പദ്ധതി", "കൃഷിഭവൻ"],
    },
    "world": {
        "en": ["pineapple market global", "pineapple exports prices"],
        "ml": ["pineapple market global"],
    },
}

_cache: dict[tuple[str, str], tuple[float, list[dict]]] = {}


@dataclass
class NewsItem:
    title: str
    link: str
    source: str
    published: str | None  # ISO time

    @property
    def key(self) -> str:
        return re.sub(r"\W+", "", self.title.lower())[:80]


def _feed_url(query: str, lang: str) -> str:
    params = {"q": f"{query} when:30d", "hl": "ml" if lang == "ml" else "en-IN", "gl": "IN",
              "ceid": "IN:ml" if lang == "ml" else "IN:en"}
    return f"{RSS_URL}?{urlencode(params)}"


def parse_rss(xml_text: str) -> list[NewsItem]:
    items = []
    for node in ET.fromstring(xml_text).iter("item"):
        title = (node.findtext("title") or "").strip()
        source = (node.findtext("source") or "").strip()
        # Google appends " - Source" to titles; drop it since the source is shown separately
        if source and title.endswith(" - " + source):
            title = title[: -len(source) - 3]
        published = None
        if raw := node.findtext("pubDate"):
            try:
                published = parsedate_to_datetime(raw).astimezone(UTC).isoformat()
            except (TypeError, ValueError):
                pass
        if title:
            items.append(NewsItem(title=title, link=(node.findtext("link") or "").strip(), source=source,
                                  published=published))
    return items


def fetch(topic: str, lang: str, limit: int = 30) -> list[dict]:
    key = (topic, lang)
    hit = _cache.get(key)
    if hit and time.time() - hit[0] < CACHE_SECONDS:
        return hit[1][:limit]
    seen: dict[str, NewsItem] = {}
    errors = 0
    headers = {"User-Agent": "Mozilla/5.0 PineapplePlots"}
    with httpx.Client(timeout=10, follow_redirects=True, headers=headers) as client:
        for query in TOPICS[topic][lang]:
            try:
                r = client.get(_feed_url(query, lang))
                r.raise_for_status()
                for item in parse_rss(r.text):
                    seen.setdefault(item.key, item)
            except (httpx.HTTPError, ET.ParseError):
                errors += 1
    if errors == len(TOPICS[topic][lang]):
        raise RuntimeError("news feed unavailable")
    epoch = datetime.min.replace(tzinfo=UTC).isoformat()
    items = sorted((asdict(i) for i in seen.values()), key=lambda i: i["published"] or epoch, reverse=True)
    _cache[key] = (time.time(), items)
    return items[:limit]


PRICE_RE = re.compile(r"(?:₹|Rs\.?\s?|INR\s?)(\d{2,3})(?:\s?(?:/|per|a)\s?kg)?", re.I)


def price_mentions(items: list[dict]) -> list[dict]:
    """Pineapple headlines that quote a per-kg rate, e.g. 'Pineapple price crosses ₹50'."""
    out = []
    for i in items:
        t = i["title"]
        if not re.search(r"pineapple|പൈനാപ്പിൾ|കൈതച്ചക്ക", t, re.I):
            continue
        if m := PRICE_RE.search(t):
            rate = int(m.group(1))
            if 5 <= rate <= 200:  # plausible farm-gate rupees per kg
                out.append({**i, "rate_per_kg": rate})
    return out
