from decimal import Decimal

from pydantic import BaseModel

from app.schemas.finance import PriceOut
from app.schemas.job import JobOut


class Totals(BaseModel):
    plots: int
    acres: Decimal
    plants: int


class Alert(BaseModel):
    kind: str  # next_harvest | lease_ending | harvest_after_lease
    plot_id: int
    plot_name: str
    date: str
    kg: float | None = None


class Insight(BaseModel):
    kind: str  # price_vs_avg | rent_due | best_plot | sprays_due
    value: float
    extra: dict = {}


class Dashboard(BaseModel):
    expected_kg_90d: float
    expected_value: float | None
    latest_price: PriceOut | None
    previous_price: PriceOut | None
    totals: Totals
    stages: dict[str, int]
    this_week: list[JobOut]
    alerts: list[Alert]
    insights: list[Insight]
    tip: dict[str, str]
    weather_at: dict | None  # {plot_id, plot_name, lat, lng}
