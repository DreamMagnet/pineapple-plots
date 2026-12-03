from datetime import date

from pydantic import BaseModel

from app.services.crop import JobType


class JobOut(BaseModel):
    key: str
    type: JobType
    date: date
    plot_id: int
    plot_name: str
    done: bool
    done_on: date | None = None
    dose: int | None = None
    year: int = 0
    days_before: int | None = None
    after_lease: bool = False


class JobDoneIn(BaseModel):
    plot_id: int
    job_key: str
    done_on: date | None = None
