"""Admin commands.

    python -m app.cli create-user EMAIL [--name NAME]   (asks for the password)
    python -m app.cli seed                              (adds sample plots for trying the app)
"""

import argparse
import getpass
import sys
from datetime import date, timedelta
from decimal import Decimal

from sqlalchemy import select

from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models import Expense, JobDone, Plot, Price, Sale, User
from app.services.dates import add_months


def create_user(email: str, name: str, password: str | None) -> None:
    password = password or getpass.getpass("Password (8+ characters): ")
    if len(password) < 8:
        sys.exit("Password must be at least 8 characters.")
    with SessionLocal() as db:
        email = email.strip().lower()
        user = db.scalar(select(User).filter_by(email=email))
        if user:
            user.password_hash, user.name = hash_password(password), name or user.name
            print(f"Updated password for {email}")
        else:
            db.add(User(email=email, name=name, password_hash=hash_password(password)))
            print(f"Created user {email}")
        db.commit()


def seed() -> None:
    t = date.today()
    d, m = (lambda n: t + timedelta(days=n)), (lambda n: add_months(t, n))
    with SessionLocal() as db:
        if db.scalar(select(Plot).limit(1)):
            sys.exit("There are already plots; seed only runs on an empty database.")
        rows = [
            ("Kalloorkad", 9.9476, 76.6411, "Joseph K. V.", 2.5, m(-8), m(28), 60000, d(-235), 45000),
            ("Ayavana", 9.9831, 76.6219, "Mary Thomas", 3, m(-32), m(4), 70000, d(-960), 52000),
            ("Manjalloor", 9.9562, 76.6688, "Ravi P.", 2, m(-13), m(23), 50000, d(-370), 36000),
            ("Kadalikkad", 9.9289, 76.6127, "Abdul Kareem", 2.5, m(-3), m(33), 45000, d(-80), 44000),
            ("Vazhakulam east", 9.9405, 76.6356, "Sreedevi N.", 1.5, m(-40), m(-4), 40000, m(-39), 26000),
        ]
        plots = []
        for name, lat, lng, owner, acres, start, end, rent, planted, plants in rows:
            p = Plot(name=name, village=name.split()[0], lat=lat, lng=lng, owner_name=owner,
                     owner_phone="+91 94470 00000", area_acres=Decimal(str(acres)), lease_start=start,
                     lease_end=end, rent_per_year=Decimal(rent), planting_date=planted, plant_count=plants)
            db.add(p)
            plots.append(p)
        db.flush()
        k, a, mj, _, _ = plots
        done_keys = ("fert-0-1", "pest-0", "fert-0-2", "fert-0-3", "rent-0")
        db.add_all([JobDone(plot_id=k.id, job_key=key, done_on=d(-30)) for key in done_keys])
        db.add(JobDone(plot_id=mj.id, job_key="spray-0", done_on=d(-135)))
        rates = [46, 44, 42, 43, 41, 41, 40]
        db.add_all([Price(priced_on=d(-3 * i), rate_per_kg=Decimal(r)) for i, r in enumerate(rates)])
        db.add_all([
            Sale(plot_id=a.id, sold_on=d(-200), kg=21000, rate_per_kg=38, amount=798000, buyer="Vazhakulam market"),
            Sale(plot_id=mj.id, sold_on=d(-150), kg=6000, rate_per_kg=35, amount=210000, buyer="Local trader"),
            Expense(plot_id=k.id, spent_on=d(-240), kind="rent", amount=60000),
            Expense(plot_id=k.id, spent_on=d(-236), kind="suckers", amount=110000, notes="45,000 suckers"),
            Expense(plot_id=k.id, spent_on=d(-30), kind="labour", amount=24000, notes="8 workers, 3 days"),
            Expense(plot_id=a.id, spent_on=d(-210), kind="labour", amount=52000, notes="Harvest"),
            Expense(plot_id=mj.id, spent_on=d(-60), kind="shade", amount=14000, notes="Shade net"),
        ])
        db.commit()
        print("Added 5 sample plots.")


def main() -> None:
    parser = argparse.ArgumentParser(prog="python -m app.cli")
    sub = parser.add_subparsers(dest="cmd", required=True)
    cu = sub.add_parser("create-user", help="add a family member, or reset their password")
    cu.add_argument("email")
    cu.add_argument("--name", default="")
    cu.add_argument("--password", help="skip the prompt (avoid on shared machines)")
    sub.add_parser("seed", help="add sample plots to an empty database")
    args = parser.parse_args()
    if args.cmd == "create-user":
        create_user(args.email, args.name, args.password)
    else:
        seed()


if __name__ == "__main__":
    main()
