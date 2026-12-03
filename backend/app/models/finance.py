from datetime import date
from decimal import Decimal

from sqlalchemy import ForeignKey, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class Sale(Base):
    __tablename__ = "sales"

    id: Mapped[int] = mapped_column(primary_key=True)
    plot_id: Mapped[int] = mapped_column(ForeignKey("plots.id", ondelete="CASCADE"), index=True)
    sold_on: Mapped[date]
    kg: Mapped[Decimal | None] = mapped_column(Numeric(12, 2))
    rate_per_kg: Mapped[Decimal | None] = mapped_column(Numeric(8, 2))
    amount: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    buyer: Mapped[str | None] = mapped_column(String(120))
    notes: Mapped[str | None] = mapped_column(Text)


class Expense(Base):
    __tablename__ = "expenses"

    id: Mapped[int] = mapped_column(primary_key=True)
    plot_id: Mapped[int] = mapped_column(ForeignKey("plots.id", ondelete="CASCADE"), index=True)
    spent_on: Mapped[date]
    kind: Mapped[str] = mapped_column(String(30))
    amount: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    notes: Mapped[str | None] = mapped_column(Text)


class Price(Base):
    """A day's pineapple rate, typed in by hand."""

    __tablename__ = "prices"

    id: Mapped[int] = mapped_column(primary_key=True)
    priced_on: Mapped[date] = mapped_column(index=True)
    market: Mapped[str] = mapped_column(String(80), default="Vazhakulam")
    grade: Mapped[str] = mapped_column(String(30), default="Green")
    rate_per_kg: Mapped[Decimal] = mapped_column(Numeric(8, 2))
