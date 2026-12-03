from datetime import date
from decimal import Decimal
from enum import StrEnum

from pydantic import BaseModel, Field, model_validator

from app.schemas.common import ORMModel


class ExpenseKind(StrEnum):
    RENT = "rent"
    SUCKERS = "suckers"
    MANURE = "manure"
    FERTILIZER = "fertilizer"
    CHEMICALS = "chemicals"
    LABOUR = "labour"
    TRANSPORT = "transport"
    SHADE = "shade"
    OTHER = "other"


class SaleIn(BaseModel):
    plot_id: int
    sold_on: date
    kg: Decimal | None = Field(default=None, ge=0)
    rate_per_kg: Decimal | None = Field(default=None, ge=0)
    amount: Decimal | None = Field(default=None, ge=0)
    buyer: str | None = None
    notes: str | None = None

    @model_validator(mode="after")
    def fill_amount(self):
        if self.amount is None:
            if self.kg is None or self.rate_per_kg is None:
                raise ValueError("Give the amount, or both kg and rate per kg")
            self.amount = (self.kg * self.rate_per_kg).quantize(Decimal(1))
        return self


class SaleOut(SaleIn, ORMModel):
    id: int
    amount: Decimal


class ExpenseIn(BaseModel):
    plot_id: int
    spent_on: date
    kind: ExpenseKind
    amount: Decimal = Field(gt=0)
    notes: str | None = None


class ExpenseOut(ExpenseIn, ORMModel):
    id: int


class PriceIn(BaseModel):
    priced_on: date
    market: str = "Vazhakulam"
    grade: str = "Green"
    rate_per_kg: Decimal = Field(gt=0)


class PriceOut(PriceIn, ORMModel):
    id: int


class PlotMoney(BaseModel):
    plot_id: int
    plot_name: str
    income: Decimal
    spent: Decimal
    profit: Decimal
    kg: Decimal
    per_acre: Decimal | None


class MoneySummary(BaseModel):
    year: int | None
    years: list[int]
    income: Decimal
    spent: Decimal
    profit: Decimal
    plots: list[PlotMoney]
    by_kind: dict[str, Decimal]
