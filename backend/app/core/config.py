from functools import lru_cache
from pathlib import Path

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    """App settings, read from environment variables or backend/.env."""

    model_config = SettingsConfigDict(env_file=BASE_DIR / ".env", extra="ignore")

    app_name: str = "Pineapple Plots"
    environment: str = "development"
    database_url: str = f"sqlite:///{BASE_DIR / 'pineapple.db'}"
    secret_key: str = "dev-only-secret-change-me-in-production-0000"
    access_token_days: int = 30
    cors_origins: list[str] = ["http://localhost:5173"]
    # Built frontend (frontend/dist). When present, FastAPI serves the website too.
    frontend_dist: Path = BASE_DIR.parent / "frontend" / "dist"
    max_photo_px: int = 1600
    # Free key from data.gov.in for Kerala mandi pineapple rates (optional)
    data_gov_api_key: str | None = None

    @model_validator(mode="after")
    def require_real_secret(self):
        if self.environment == "production" and self.secret_key.startswith("dev-only"):
            raise ValueError("Set SECRET_KEY to a long random value in production")
        return self

    @property
    def sqlalchemy_url(self) -> str:
        url = self.database_url
        # Hosts like Render and Neon hand out postgres:// URLs; SQLAlchemy needs a driver name.
        if url.startswith("postgres://"):
            url = "postgresql+psycopg://" + url.removeprefix("postgres://")
        elif url.startswith("postgresql://"):
            url = "postgresql+psycopg://" + url.removeprefix("postgresql://")
        return url


@lru_cache
def get_settings() -> Settings:
    return Settings()
