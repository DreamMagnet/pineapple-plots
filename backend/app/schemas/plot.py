from datetime import date
from decimal import Decimal

from pydantic import BaseModel, Field, model_validator

from app.schemas.common import ORMModel
from app.schemas.job import JobOut
from app.services.crop import LeaseStatus, Stage


class PlotBase(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    village: str | None = None
    landmark: str | None = None
    lat: float | None = Field(default=None, ge=-90, le=90)
    lng: float | None = Field(default=None, ge=-180, le=180)
    owner_name: str | None = None
    owner_phone: str | None = None
    area_acres: Decimal | None = Field(default=None, ge=0)
    lease_start: date | None = None
    lease_end: date | None = None
    rent_per_year: Decimal | None = Field(default=None, ge=0)
    advance: Decimal | None = Field(default=None, ge=0)
    planting_date: date | None = None
    plant_count: int | None = Field(default=None, ge=0)
    kg_per_plant: Decimal = Field(default=Decimal("1.3"), gt=0, le=5)
    variety: str = "Mauritius"
    notes: str | None = None

    @model_validator(mode="after")
    def check_dates(self):
        if self.lease_start and self.lease_end and self.lease_end <= self.lease_start:
            raise ValueError("Lease end must be after lease start")
        return self


class PlotCreate(PlotBase):
    pass


class PlotUpdate(PlotBase):
    pass


class LeaseLeft(BaseModel):
    ended: bool
    years: int | None
    months: int | None
    days: int | None


class PlotSummary(PlotBase, ORMModel):
    id: int
    lease_status: LeaseStatus
    lease_left: LeaseLeft
    lease_progress: float
    stage: Stage


class PlotDetail(PlotSummary):
    jobs: list[JobOut]
    income: Decimal
    spent: Decimal
