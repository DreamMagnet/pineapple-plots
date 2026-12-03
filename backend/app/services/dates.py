import calendar
from datetime import date, timedelta


def add_months(d: date, months: int) -> date:
    """Same day in a later month, clamped to the month's last day (31 Jan + 1 month = 28/29 Feb)."""
    m = d.month - 1 + months
    year, month = d.year + m // 12, m % 12 + 1
    return date(year, month, min(d.day, calendar.monthrange(year, month)[1]))


def add_days(d: date, days: int) -> date:
    return d + timedelta(days=days)


def months_between(start: date, end: date) -> int:
    months = (end.year - start.year) * 12 + end.month - start.month
    return months - 1 if end.day < start.day else months
