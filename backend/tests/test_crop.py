from datetime import date
from types import SimpleNamespace

from app.services import crop
from app.services.dates import add_months


def make_plot(**kw):
    base = dict(id=1, name="P", planting_date=date(2026, 4, 12), lease_start=date(2026, 4, 1),
                lease_end=date(2029, 3, 31), plant_count=1000, kg_per_plant=None)
    return SimpleNamespace(**(base | kw))


def by_key(jobs):
    return {j.key: j for j in jobs}


def test_add_months_clamps_to_month_end():
    assert add_months(date(2026, 1, 31), 1) == date(2026, 2, 28)
    assert add_months(date(2026, 11, 15), 3) == date(2027, 2, 15)


def test_first_year_calendar_follows_kau_timings():
    jobs = by_key(crop.plot_jobs(make_plot(), {}))
    assert jobs["fert-0-1"].date == date(2026, 6, 12)
    assert jobs["pest-0"].date == date(2026, 7, 21)
    assert jobs["spray-0"].date == date(2026, 11, 26)          # 228 days after planting
    assert jobs["harvest-0"].date == date(2027, 4, 7)          # 132 days after the spray
    assert all(j.date <= jobs["harvest-0"].date for j in jobs.values() if j.key.startswith("fert-0"))


def test_ticking_spray_moves_harvest():
    jobs = by_key(crop.plot_jobs(make_plot(), {"spray-0": date(2026, 12, 10)}))
    assert jobs["spray-0"].done
    assert jobs["harvest-0"].date == date(2027, 4, 21)


def test_rent_and_lease_reminders():
    jobs = by_key(crop.plot_jobs(make_plot(), {}))
    assert [k for k in jobs if k.startswith("rent-")] == ["rent-0", "rent-1", "rent-2"]
    assert jobs["lease-90"].date == date(2028, 12, 31)
    assert jobs["lease-end"].date == date(2029, 3, 31)


def test_harvest_after_lease_is_flagged_not_dropped():
    jobs = by_key(crop.plot_jobs(make_plot(lease_end=date(2028, 1, 31)), {}))
    assert "harvest-1" in jobs and jobs["harvest-1"].after_lease


def test_stage_and_lease_status():
    p = make_plot()
    jobs = crop.plot_jobs(p, {})
    assert crop.crop_stage(jobs, date(2026, 8, 1)) == crop.Stage.GROWING
    assert crop.crop_stage(jobs, date(2026, 11, 20)) == crop.Stage.SPRAY
    done = crop.plot_jobs(p, {"spray-0": date(2026, 11, 26)})
    assert crop.crop_stage(done, date(2027, 1, 10)) == crop.Stage.FRUIT
    assert crop.crop_stage(done, date(2027, 4, 1)) == crop.Stage.HARVEST
    assert crop.lease_status(p, date(2026, 12, 3)) == crop.LeaseStatus.RUNNING
    assert crop.lease_status(p, date(2028, 12, 1)) == crop.LeaseStatus.ENDING
    assert crop.lease_status(p, date(2029, 4, 1)) == crop.LeaseStatus.ENDED
    assert crop.lease_left(p, date(2026, 12, 3)) == {"ended": False, "years": 2, "months": 3, "days": 849}


def test_expected_kg_falls_in_ratoon_years():
    p = make_plot()
    jobs = by_key(crop.plot_jobs(p, {}))
    assert crop.expected_kg(jobs["harvest-0"], p) == 1300
    assert round(crop.expected_kg(jobs["harvest-1"], p)) == 1040
