"""Pineapple crop calendar.

Timings follow Kerala Agricultural University advice for the Mauritius variety:
- fertilizer (N + K) every 2 months from month 2, six doses, none after harvest
- mealy bug check around day 100
- flowering spray (ethephon) at 7 to 8 months, when plants have 39 to 42 leaves
- harvest 130 to 135 days after the spray
- two ratoon crops in years 2 and 3
Jobs are computed from the plot, not stored. Only "done" ticks are stored (JobDone).
"""

from dataclasses import dataclass
from datetime import date
from decimal import Decimal
from enum import StrEnum

from app.services.dates import add_days, add_months, months_between

SPRAY_DAYS = 228
HARVEST_AFTER_SPRAY = 132
RATOON_YEARS = 3
YEAR_YIELD_FACTOR = (1.0, 0.8, 0.6)  # rough fall in yield in ratoon years
DEFAULT_KG_PER_PLANT = Decimal("1.3")
LEASE_REMINDER_DAYS = (180, 90, 30)
ENDING_SOON_DAYS = 183


class JobType(StrEnum):
    FERTILIZER = "fert"
    PEST_CHECK = "pest"
    SPRAY = "spray"
    HARVEST = "harvest"
    RENT = "rent"
    LEASE_REMINDER = "lease"
    LEASE_END = "leaseEnd"


class LeaseStatus(StrEnum):
    RUNNING = "running"
    ENDING = "ending"
    ENDED = "ended"


class Stage(StrEnum):
    NONE = "none"
    GROWING = "growing"
    SPRAY = "spray"
    FRUIT = "fruit"
    HARVEST = "harvest"
    FINISHED = "finished"


@dataclass
class Job:
    key: str
    type: JobType
    date: date
    plot_id: int
    plot_name: str
    done_on: date | None = None
    dose: int | None = None
    year: int = 0
    days_before: int | None = None
    after_lease: bool = False

    @property
    def done(self) -> bool:
        return self.done_on is not None


class PlotLike:  # the attributes the calendar reads (a Plot model fits)
    id: int
    name: str
    planting_date: date | None
    lease_start: date | None
    lease_end: date | None
    plant_count: int | None
    kg_per_plant: Decimal | None


def plot_jobs(plot: PlotLike, done: dict[str, date]) -> list[Job]:
    jobs: list[Job] = []
    end = plot.lease_end

    def add(key: str, type_: JobType, when: date, **extra) -> None:
        if end and when > end and type_ not in (JobType.LEASE_END, JobType.HARVEST):
            return
        jobs.append(Job(key=key, type=type_, date=when, plot_id=plot.id, plot_name=plot.name,
                        done_on=done.get(key), **extra))

    if plot.planting_date:
        planted = plot.planting_date
        prev_spray: date | None = None
        for year in range(RATOON_YEARS):
            if year == 0:
                for dose in range(1, 7):
                    add(f"fert-0-{dose}", JobType.FERTILIZER, add_months(planted, 2 * dose), dose=dose)
                add("pest-0", JobType.PEST_CHECK, add_days(planted, 100))
                planned = add_days(planted, SPRAY_DAYS)
            elif prev_spray:
                planned = add_days(prev_spray, 365)
            spray_key = f"spray-{year}"
            spray_date = done.get(spray_key, planned)
            if year > 0:  # ratoon: feed and check pests in the months before the spray
                for dose in range(1, 4):
                    add(f"fert-{year}-{dose}", JobType.FERTILIZER, add_months(spray_date, -8 + 2 * dose),
                        dose=dose, year=year)
                add(f"pest-{year}", JobType.PEST_CHECK, add_months(spray_date, -4), year=year)
            if end and spray_date > end:
                break
            add(spray_key, JobType.SPRAY, planned, year=year)
            harvest = add_days(spray_date, HARVEST_AFTER_SPRAY)
            add(f"harvest-{year}", JobType.HARVEST, harvest, year=year, after_lease=bool(end and harvest > end))
            if year == 0:  # no fertilizer after the first harvest
                jobs[:] = [j for j in jobs if not (j.type == JobType.FERTILIZER and j.date > harvest)]
            prev_spray = spray_date

    if plot.lease_start and end:
        i, due = 0, plot.lease_start
        while due < end:
            add(f"rent-{i}", JobType.RENT, due, year=i)
            i += 1
            due = add_months(plot.lease_start, 12 * i)

    if end:
        for days in LEASE_REMINDER_DAYS:
            add(f"lease-{days}", JobType.LEASE_REMINDER, add_days(end, -days), days_before=days)
        add("lease-end", JobType.LEASE_END, end)

    return sorted(jobs, key=lambda j: j.date)


def lease_status(plot: PlotLike, today: date) -> LeaseStatus:
    if not plot.lease_end:
        return LeaseStatus.RUNNING
    left = (plot.lease_end - today).days
    if left < 0:
        return LeaseStatus.ENDED
    return LeaseStatus.ENDING if left < ENDING_SOON_DAYS else LeaseStatus.RUNNING


def lease_left(plot: PlotLike, today: date) -> dict:
    """Time left on the lease as numbers; the frontend words it in Malayalam or English."""
    if not plot.lease_end:
        return {"ended": False, "years": None, "months": None, "days": None}
    if plot.lease_end < today:
        return {"ended": True, "years": 0, "months": 0, "days": 0}
    months = months_between(today, plot.lease_end)
    return {"ended": False, "years": months // 12, "months": months % 12, "days": (plot.lease_end - today).days}


def lease_progress(plot: PlotLike, today: date) -> float:
    if not (plot.lease_start and plot.lease_end) or plot.lease_end <= plot.lease_start:
        return 0.0
    total = (plot.lease_end - plot.lease_start).days
    return round(min(100.0, max(0.0, (today - plot.lease_start).days / total * 100)), 1)


def crop_stage(jobs: list[Job], today: date) -> Stage:
    harvests = [j for j in jobs if j.type == JobType.HARVEST]
    if not harvests:
        return Stage.NONE
    pending = [j for j in harvests if not j.done]
    if not pending:
        return Stage.FINISHED
    harvest = pending[0]
    spray = next((j for j in jobs if j.key == f"spray-{harvest.year}"), None)
    if spray and not spray.done:
        return Stage.SPRAY if (spray.date - today).days <= 14 else Stage.GROWING
    return Stage.FRUIT if (harvest.date - today).days > 21 else Stage.HARVEST


def expected_kg(job: Job, plot: PlotLike) -> float:
    factor = YEAR_YIELD_FACTOR[job.year] if job.year < len(YEAR_YIELD_FACTOR) else YEAR_YIELD_FACTOR[-1]
    return (plot.plant_count or 0) * float(plot.kg_per_plant or DEFAULT_KG_PER_PLANT) * factor


TIPS = [
    ("Do the flowering spray only in dry weather. If it rains within 36 hours, spray again.",
     "ഹോർമോൺ സ്പ്രേ ഉണങ്ങിയ കാലാവസ്ഥയിൽ മാത്രം. 36 മണിക്കൂറിനകം മഴ പെയ്താൽ വീണ്ടും ചെയ്യുക."),
    ("Skip fertilizer during heavy rain; give it when the rain eases.",
     "കനത്ത മഴയത്ത് വളം ഇടരുത്; മഴ കുറയുമ്പോൾ ഇടുക."),
    ("In hot dry weeks, cover fruit with straw or dry leaves to stop sunburn.",
     "ചൂടുള്ള ആഴ്ചകളിൽ കായ്കൾ വൈക്കോലോ ഉണങ്ങിയ ഇലയോ കൊണ്ട് മൂടുക."),
    ("Control ants; they spread mealy bugs that cause wilt.",
     "ഉറുമ്പിനെ നിയന്ത്രിക്കുക; അവ മീലിമൂട്ടയെ പരത്തും."),
    ("For ratoon crops, keep only 1 or 2 suckers per plant.",
     "റാറ്റൂൺ വിളയ്ക്ക് ഒരു ചെടിയിൽ 1-2 കന്നുകൾ മാത്രം നിർത്തുക."),
    ("Use healthy suckers of 400 to 500 g, dried in shade for 8 to 10 days before planting.",
     "400-500 ഗ്രാം ആരോഗ്യമുള്ള കന്നുകൾ, 8-10 ദിവസം തണലിൽ ഉണക്കി നടുക."),
    ("Keep drains clear in the monsoon; standing water causes heart rot.",
     "മഴക്കാലത്ത് ചാലുകൾ വൃത്തിയാക്കുക; വെള്ളം കെട്ടിയാൽ കൂമ്പുചീയൽ വരും."),
]


def tip_of_week(today: date) -> tuple[str, str]:
    return TIPS[(today - date(2024, 1, 1)).days // 7 % len(TIPS)]
