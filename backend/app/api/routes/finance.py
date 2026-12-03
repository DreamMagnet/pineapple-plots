from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import select

from app.api.deps import DB, CurrentUser
from app.api.routes.plots import get_plot
from app.models import Expense, Price, Sale
from app.schemas.finance import ExpenseIn, ExpenseOut, MoneySummary, PriceIn, PriceOut, SaleIn, SaleOut
from app.services import money

router = APIRouter(tags=["money"])


def _list(db, model, date_col, plot_id: int | None, limit: int):
    q = select(model).order_by(date_col.desc(), model.id.desc()).limit(limit)
    if plot_id is not None:
        q = q.where(model.plot_id == plot_id)
    return list(db.scalars(q))


def _delete(db, model, row_id: int):
    row = db.get(model, row_id)
    if not row:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Not found")
    db.delete(row)
    db.commit()


@router.get("/sales", response_model=list[SaleOut])
def list_sales(db: DB, _: CurrentUser, plot_id: int | None = None, limit: int = Query(100, le=1000)):
    return _list(db, Sale, Sale.sold_on, plot_id, limit)


@router.post("/sales", response_model=SaleOut, status_code=status.HTTP_201_CREATED)
def add_sale(body: SaleIn, db: DB, _: CurrentUser):
    get_plot(db, body.plot_id)
    row = Sale(**body.model_dump())
    db.add(row)
    db.commit()
    return row


@router.delete("/sales/{row_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_sale(row_id: int, db: DB, _: CurrentUser):
    _delete(db, Sale, row_id)


@router.get("/expenses", response_model=list[ExpenseOut])
def list_expenses(db: DB, _: CurrentUser, plot_id: int | None = None, limit: int = Query(100, le=1000)):
    return _list(db, Expense, Expense.spent_on, plot_id, limit)


@router.post("/expenses", response_model=ExpenseOut, status_code=status.HTTP_201_CREATED)
def add_expense(body: ExpenseIn, db: DB, _: CurrentUser):
    get_plot(db, body.plot_id)
    row = Expense(**body.model_dump())
    db.add(row)
    db.commit()
    return row


@router.delete("/expenses/{row_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_expense(row_id: int, db: DB, _: CurrentUser):
    _delete(db, Expense, row_id)


@router.get("/prices", response_model=list[PriceOut])
def list_prices(db: DB, _: CurrentUser, limit: int = Query(60, le=500)):
    return list(db.scalars(select(Price).order_by(Price.priced_on.desc(), Price.id.desc()).limit(limit)))


@router.post("/prices", response_model=PriceOut, status_code=status.HTTP_201_CREATED)
def add_price(body: PriceIn, db: DB, _: CurrentUser):
    row = Price(**body.model_dump())
    db.add(row)
    db.commit()
    return row


@router.delete("/prices/{row_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_price(row_id: int, db: DB, _: CurrentUser):
    _delete(db, Price, row_id)


@router.get("/money/summary", response_model=MoneySummary)
def money_summary(db: DB, _: CurrentUser, year: int | None = None):
    return money.summary(db, year)
