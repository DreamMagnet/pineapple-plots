from decimal import Decimal

from sqlalchemy import extract, select
from sqlalchemy.orm import Session

from app.models import Expense, Plot, Sale
from app.schemas.finance import MoneySummary, PlotMoney


def summary(db: Session, year: int | None) -> MoneySummary:
    sales_q, exp_q = select(Sale), select(Expense)
    if year:
        sales_q = sales_q.where(extract("year", Sale.sold_on) == year)
        exp_q = exp_q.where(extract("year", Expense.spent_on) == year)
    sales, expenses = list(db.scalars(sales_q)), list(db.scalars(exp_q))
    years = sorted({s.sold_on.year for s in db.scalars(select(Sale))}
                   | {e.spent_on.year for e in db.scalars(select(Expense))}, reverse=True)

    rows = []
    for p in db.scalars(select(Plot).order_by(Plot.name)):
        income = sum((s.amount for s in sales if s.plot_id == p.id), Decimal(0))
        spent = sum((e.amount for e in expenses if e.plot_id == p.id), Decimal(0))
        if not income and not spent:
            continue
        kg = sum((s.kg or Decimal(0) for s in sales if s.plot_id == p.id), Decimal(0))
        profit = income - spent
        per_acre = (profit / p.area_acres).quantize(Decimal(1)) if p.area_acres else None
        rows.append(PlotMoney(plot_id=p.id, plot_name=p.name, income=income, spent=spent, profit=profit,
                              kg=kg, per_acre=per_acre))

    by_kind: dict[str, Decimal] = {}
    for e in expenses:
        by_kind[e.kind] = by_kind.get(e.kind, Decimal(0)) + e.amount
    income = sum((r.income for r in rows), Decimal(0))
    spent = sum((r.spent for r in rows), Decimal(0))
    return MoneySummary(year=year, years=years, income=income, spent=spent, profit=income - spent,
                        plots=sorted(rows, key=lambda r: r.profit, reverse=True),
                        by_kind=dict(sorted(by_kind.items(), key=lambda kv: kv[1], reverse=True)))
