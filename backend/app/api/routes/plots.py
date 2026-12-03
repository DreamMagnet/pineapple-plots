from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select

from app.api.deps import DB, CurrentUser, Today
from app.models import Plot
from app.schemas.plot import PlotCreate, PlotDetail, PlotSummary, PlotUpdate
from app.services import plots as svc

router = APIRouter(prefix="/plots", tags=["plots"])


def get_plot(db, plot_id: int) -> Plot:
    plot = db.get(Plot, plot_id)
    if not plot:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Plot not found")
    return plot


@router.get("", response_model=list[PlotSummary])
def list_plots(db: DB, _: CurrentUser, today: Today):
    plots = list(db.scalars(select(Plot).order_by(Plot.name)))
    jobs = svc.all_jobs(db, plots)
    return [svc.summarize(p, [j for j in jobs if j.plot_id == p.id], today) for p in plots]


@router.post("", response_model=PlotDetail, status_code=status.HTTP_201_CREATED)
def create_plot(body: PlotCreate, db: DB, _: CurrentUser, today: Today):
    plot = Plot(**body.model_dump())
    db.add(plot)
    db.commit()
    return svc.detail(db, plot, today)


@router.get("/{plot_id}", response_model=PlotDetail)
def read_plot(plot_id: int, db: DB, _: CurrentUser, today: Today):
    return svc.detail(db, get_plot(db, plot_id), today)


@router.put("/{plot_id}", response_model=PlotDetail)
def update_plot(plot_id: int, body: PlotUpdate, db: DB, _: CurrentUser, today: Today):
    plot = get_plot(db, plot_id)
    for k, v in body.model_dump().items():
        setattr(plot, k, v)
    db.commit()
    return svc.detail(db, plot, today)


@router.delete("/{plot_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_plot(plot_id: int, db: DB, _: CurrentUser):
    db.delete(get_plot(db, plot_id))
    db.commit()
