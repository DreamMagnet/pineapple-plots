from datetime import date

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.api.deps import today
from app.core.security import hash_password
from app.db.base import Base
from app.db.session import get_db
from app.main import app
from app.models import User

TODAY = date(2026, 12, 3)


@pytest.fixture
def db():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine, expire_on_commit=False)
    with Session() as s:
        s.add(User(email="appa@example.com", name="Appa", password_hash=hash_password("pineapple1")))
        s.commit()
    yield Session
    engine.dispose()


@pytest.fixture
def client(db):
    def _get_db():
        with db() as s:
            yield s

    app.dependency_overrides[get_db] = _get_db
    app.dependency_overrides[today] = lambda: TODAY
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


@pytest.fixture
def auth(client):
    r = client.post("/api/auth/login", data={"username": "appa@example.com", "password": "pineapple1"})
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


@pytest.fixture
def plot(client, auth):
    body = {"name": "Kalloorkad", "lat": 9.94, "lng": 76.64, "area_acres": "2.5", "lease_start": "2026-04-01",
            "lease_end": "2029-03-31", "rent_per_year": "60000", "planting_date": "2026-04-12", "plant_count": 45000}
    r = client.post("/api/plots", json=body, headers=auth)
    assert r.status_code == 201, r.text
    return r.json()
