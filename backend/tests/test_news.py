import httpx

from app.services import market, news

RSS = """<?xml version="1.0"?><rss><channel>
<item><title>Pineapple price crosses ₹50 a kg in Vazhakulam - Kerala Kaumudi</title><link>https://example.com/a</link>
<pubDate>Wed, 02 Dec 2026 06:00:00 GMT</pubDate><source url="https://k.com">Kerala Kaumudi</source></item>
<item><title>Krishi Bhavan opens applications - The Hindu</title><link>https://example.com/b</link>
<pubDate>Thu, 03 Dec 2026 04:00:00 GMT</pubDate><source url="https://h.com">The Hindu</source></item>
</channel></rss>"""


def test_parse_rss_strips_source_and_reads_dates():
    items = news.parse_rss(RSS)
    assert items[0].title == "Pineapple price crosses ₹50 a kg in Vazhakulam"
    assert items[0].source == "Kerala Kaumudi"
    assert items[1].published.startswith("2026-12-03T04:00")


def test_fetch_merges_dedupes_and_sorts(monkeypatch):
    news._cache.clear()

    def handler(request):
        return httpx.Response(200, text=RSS)

    real_client = httpx.Client
    monkeypatch.setattr(news.httpx, "Client", lambda **kw: real_client(transport=httpx.MockTransport(handler), **kw))
    items = news.fetch("pineapple", "en")
    assert len(items) == 2  # same two stories from three searches
    assert items[0]["source"] == "The Hindu"  # newest first


def test_price_mentions_only_pineapple_headlines():
    items = [{"title": "Pineapple price crosses ₹50 a kg", "link": "", "source": "", "published": None},
             {"title": "Rubber at ₹180 per kg", "link": "", "source": "", "published": None}]
    found = news.price_mentions(items)
    assert [f["rate_per_kg"] for f in found] == [50]


def test_market_parses_quintal_prices_to_per_kg():
    rows = market.parse_records([
        {"market": "Aluva", "district": "Ernakulam", "variety": "Other", "arrival_date": "03/12/2026",
         "min_price": "4000", "max_price": "5000", "modal_price": "4500"},
        {"market": "Bad", "arrival_date": "x", "modal_price": ""},
    ])
    assert rows == [{"market": "Aluva", "district": "Ernakulam", "variety": "Other", "date": "2026-12-03",
                     "min": 40.0, "max": 50.0, "modal": 45.0}]


def test_market_without_key_says_not_configured(monkeypatch):
    monkeypatch.setattr(market, "get_settings", lambda: type("S", (), {"data_gov_api_key": None})())
    assert market.kerala_pineapple() == {"configured": False, "rows": []}


def test_dashboard_insights(client, auth, plot):
    for d, r in (("2026-11-20", 40), ("2026-11-27", 42), ("2026-12-03", 47)):
        client.post("/api/prices", json={"priced_on": d, "rate_per_kg": r}, headers=auth)
    kinds = {i["kind"]: i for i in client.get("/api/dashboard", headers=auth).json()["insights"]}
    assert kinds["price_vs_avg"]["value"] == 4.0
    assert kinds["sprays_due"]["extra"]["plants"] == 45000


def test_news_route_handles_outage(client, auth, monkeypatch):
    def boom(*a, **k):
        raise RuntimeError("down")

    monkeypatch.setattr(news, "fetch", boom)
    assert client.get("/api/news", headers=auth).status_code == 503
    m = client.get("/api/market", headers=auth).json()
    assert m["headlines"] == []
