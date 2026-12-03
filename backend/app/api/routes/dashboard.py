from fastapi import APIRouter, HTTPException, Query, status

from app.api.deps import DB, CurrentUser, Today
from app.schemas.dashboard import Dashboard
from app.services import dashboard, weather

router = APIRouter(tags=["dashboard"])


@router.get("/dashboard", response_model=Dashboard)
def get_dashboard(db: DB, _: CurrentUser, today: Today):
    return dashboard.build(db, today)


@router.get("/weather")
def get_weather(_: CurrentUser, lat: float = Query(ge=-90, le=90), lng: float = Query(ge=-180, le=180)):
    try:
        return weather.forecast(lat, lng)
    except Exception as exc:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Weather not available right now") from exc
