from fastapi import APIRouter

from app.api.routes import auth, dashboard, finance, jobs, news, photos, plots

api_router = APIRouter(prefix="/api")
for module in (auth, plots, jobs, finance, photos, dashboard, news):
    api_router.include_router(module.router)
