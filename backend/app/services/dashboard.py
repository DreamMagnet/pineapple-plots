from datetime import date, timedelta
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Plot, Price
from app.schemas.dashboard import Alert, Dashboard, Insight, Totals
from app.schemas.finance import PriceOut
from app.services import crop, money
from app.services.plots import all_jobs, job_out


def build(db: Session, today: date) -> Dashboard:
    plots = list(db.scalars(select(Plot).order_by(Plot.name)))
    by_id = {p.id: p for p in plots}
    jobs = all_jobs(db, plots)

    # harvests from two weeks ago (may still be running) to three months ahead
    window = [j for j in jobs if j.type == crop.JobType.HARVEST and not j.done
              and today - timedelta(days=14) <= j.date <= today + timedelta(days=90)]
    kg = sum(crop.expected_kg(j, by_id[j.plot_id]) for j in window)

    prices = list(db.scalars(select(Price).order_by(Price.priced_on.desc(), Price.id.desc()).limit(60)))
    latest = prices[0] if prices else None
    previous = next((p for p in prices if latest and (latest.priced_on - p.priced_on).days >= 12), None)

    stages: dict[str, int] = {}
    for p in plots:
        if crop.lease_status(p, today) == crop.LeaseStatus.ENDED:
            continue
        stage = crop.crop_stage([j for j in jobs if j.plot_id == p.id], today)
        stages[stage] = stages.get(stage, 0) + 1

    this_week = [j for j in jobs if not j.done and j.date <= today + timedelta(days=7)
                 and (today - j.date).days <= 30]

    alerts: list[Alert] = []
    nxt = next((j for j in jobs if j.type == crop.JobType.HARVEST and not j.done
                and j.date >= today - timedelta(days=14)), None)
    if nxt:
        alerts.append(Alert(kind="next_harvest", plot_id=nxt.plot_id, plot_name=nxt.plot_name,
                            date=nxt.date.isoformat(), kg=round(crop.expected_kg(nxt, by_id[nxt.plot_id]))))
    for p in plots:
        if crop.lease_status(p, today) == crop.LeaseStatus.ENDING:
            alerts.append(Alert(kind="lease_ending", plot_id=p.id, plot_name=p.name, date=p.lease_end.isoformat()))
    for j in jobs:
        if (j.type == crop.JobType.HARVEST and j.after_lease and not j.done
                and today <= j.date <= today + timedelta(days=365)):
            alerts.append(Alert(kind="harvest_after_lease", plot_id=j.plot_id, plot_name=j.plot_name,
                                date=j.date.isoformat()))

    insights = build_insights(db, plots, jobs, prices, today)

    located = next((p for p in plots if p.lat is not None and p.lng is not None), None)
    en, ml = crop.tip_of_week(today)
    return Dashboard(
        expected_kg_90d=round(kg),
        expected_value=round(kg * float(latest.rate_per_kg)) if latest else None,
        latest_price=PriceOut.model_validate(latest) if latest else None,
        previous_price=PriceOut.model_validate(previous) if previous else None,
        totals=Totals(plots=len(plots), acres=sum((p.area_acres or Decimal(0) for p in plots), Decimal(0)),
                      plants=sum(p.plant_count or 0 for p in plots)),
        stages=stages,
        this_week=[job_out(j) for j in this_week],
        alerts=alerts,
        insights=insights,
        tip={"en": en, "ml": ml},
        weather_at={"plot_id": located.id, "plot_name": located.name, "lat": located.lat, "lng": located.lng}
        if located else None,
    )


def build_insights(db: Session, plots: list[Plot], jobs: list[crop.Job], prices: list[Price],
                   today: date) -> list[Insight]:
    out: list[Insight] = []
    recent = [float(p.rate_per_kg) for p in prices if (today - p.priced_on).days <= 30]
    if len(recent) >= 3:
        avg = sum(recent) / len(recent)
        out.append(Insight(kind="price_vs_avg", value=round(recent[0] - avg, 1),
                           extra={"latest": recent[0], "avg": round(avg, 1)}))

    by_id = {p.id: p for p in plots}
    rent = [j for j in jobs if j.type == crop.JobType.RENT and not j.done
            and today - timedelta(days=30) <= j.date <= today + timedelta(days=30)]
    if rent:
        total = sum(float(by_id[j.plot_id].rent_per_year or 0) for j in rent)
        out.append(Insight(kind="rent_due", value=total, extra={"plots": len(rent)}))

    sprays = [j for j in jobs if j.type == crop.JobType.SPRAY and not j.done
              and today - timedelta(days=14) <= j.date <= today + timedelta(days=30)]
    if sprays:
        plants = sum(by_id[j.plot_id].plant_count or 0 for j in sprays)
        out.append(Insight(kind="sprays_due", value=len(sprays), extra={"plants": plants}))

    rows = [r for r in money.summary(db, today.year).plots if r.per_acre is not None]
    if len(rows) >= 2:
        best = max(rows, key=lambda r: r.per_acre)
        out.append(Insight(kind="best_plot", value=float(best.per_acre),
                           extra={"plot_id": best.plot_id, "plot_name": best.plot_name}))
    return out
