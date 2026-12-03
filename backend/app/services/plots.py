from datetime import date
from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Expense, JobDone, Plot, Sale
from app.schemas.job import JobOut
from app.schemas.plot import PlotDetail, PlotSummary
from app.services import crop


def done_map(db: Session, plot_ids: list[int] | None = None) -> dict[int, dict[str, date]]:
    q = select(JobDone.plot_id, JobDone.job_key, JobDone.done_on)
    if plot_ids is not None:
        q = q.where(JobDone.plot_id.in_(plot_ids))
    out: dict[int, dict[str, date]] = {}
    for plot_id, key, done_on in db.execute(q):
        out.setdefault(plot_id, {})[key] = done_on
    return out


def job_out(job: crop.Job) -> JobOut:
    return JobOut(key=job.key, type=job.type, date=job.date, plot_id=job.plot_id, plot_name=job.plot_name,
                  done=job.done, done_on=job.done_on, dose=job.dose, year=job.year,
                  days_before=job.days_before, after_lease=job.after_lease)


def all_jobs(db: Session, plots: list[Plot]) -> list[crop.Job]:
    done = done_map(db, [p.id for p in plots])
    jobs = [j for p in plots for j in crop.plot_jobs(p, done.get(p.id, {}))]
    return sorted(jobs, key=lambda j: j.date)


def summarize(plot: Plot, jobs: list[crop.Job], today: date) -> PlotSummary:
    return PlotSummary.model_validate({
        **{c: getattr(plot, c) for c in PlotSummary.model_fields if hasattr(plot, c)},
        "lease_status": crop.lease_status(plot, today),
        "lease_left": crop.lease_left(plot, today),
        "lease_progress": crop.lease_progress(plot, today),
        "stage": crop.crop_stage(jobs, today),
    })


def detail(db: Session, plot: Plot, today: date) -> PlotDetail:
    jobs = crop.plot_jobs(plot, done_map(db, [plot.id]).get(plot.id, {}))
    income = db.scalar(select(func.coalesce(func.sum(Sale.amount), 0)).where(Sale.plot_id == plot.id))
    spent = db.scalar(select(func.coalesce(func.sum(Expense.amount), 0)).where(Expense.plot_id == plot.id))
    return PlotDetail(**summarize(plot, jobs, today).model_dump(), jobs=[job_out(j) for j in jobs],
                      income=Decimal(income), spent=Decimal(spent))
