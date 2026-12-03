from typing import Literal

from fastapi import APIRouter, HTTPException, Query, status

from app.api.deps import CurrentUser
from app.services import market, news

router = APIRouter(tags=["news"])


@router.get("/news")
def get_news(_: CurrentUser, topic: Literal["pineapple", "farming", "world"] = "pineapple",
             lang: Literal["en", "ml"] = "en", limit: int = Query(30, ge=1, le=60)):
    try:
        return news.fetch(topic, lang, limit)
    except RuntimeError as exc:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "News is not available right now") from exc


@router.get("/market")
def get_market(_: CurrentUser):
    """Kerala mandi rates (if a data.gov.in key is set) and pineapple headlines quoting a price."""
    try:
        mandi = market.kerala_pineapple()
    except Exception:
        mandi = {"configured": True, "rows": [], "error": "Mandi rates not available right now"}
    try:
        headlines = news.price_mentions(news.fetch("pineapple", "en", 60))[:5]
    except RuntimeError:
        headlines = []
    return {"mandi": mandi, "headlines": headlines}
