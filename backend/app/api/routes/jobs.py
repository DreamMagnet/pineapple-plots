from datetime import timedelta

from fastapi import APIRouter, Query, status
from sqlalchemy import delete, select

from app.api.deps import DB, CurrentUser, Today
from app.api.routes.plots import get_plot
from app.models import JobDone, Plot
from app.schemas.job import JobDoneIn, JobOut
from app.services.plots import all_jobs, job_out

router = APIRouter(prefix="/jobs", tags=["jobs"])


@router.get("", response_model=list[JobOut])
def list_jobs(db: DB, _: CurrentUser, today: Today,
              ahead: int = Query(14, ge=1, le=400), behind: int = Query(60, ge=0, le=400)):
    """Jobs from `behind` days ago to `ahead` days from now, across all plots."""
    jobs = all_jobs(db, list(db.scalars(select(Plot))))
    lo, hi = today - timedelta(days=behind), today + timedelta(days=ahead)
    return [job_out(j) for j in jobs if lo <= j.date <= hi]


@router.post("/done", status_code=status.HTTP_204_NO_CONTENT)
def mark_done(body: JobDoneIn, db: DB, _: CurrentUser, today: Today):
    get_plot(db, body.plot_id)
    row = db.scalar(select(JobDone).filter_by(plot_id=body.plot_id, job_key=body.job_key))
    if row:
        row.done_on = body.done_on or today
    else:
        db.add(JobDone(plot_id=body.plot_id, job_key=body.job_key, done_on=body.done_on or today))
    db.commit()


@router.delete("/done", status_code=status.HTTP_204_NO_CONTENT)
def mark_not_done(plot_id: int, job_key: str, db: DB, _: CurrentUser):
    db.execute(delete(JobDone).filter_by(plot_id=plot_id, job_key=job_key))
    db.commit()
