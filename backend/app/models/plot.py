from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import ForeignKey, Numeric, String, Text, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class Plot(Base):
    """A piece of leased land with one pineapple crop cycle."""

    __tablename__ = "plots"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    village: Mapped[str | None] = mapped_column(String(120))
    landmark: Mapped[str | None] = mapped_column(String(200))
    lat: Mapped[float | None]
    lng: Mapped[float | None]
    owner_name: Mapped[str | None] = mapped_column(String(120))
    owner_phone: Mapped[str | None] = mapped_column(String(30))
    area_acres: Mapped[Decimal | None] = mapped_column(Numeric(8, 2))
    lease_start: Mapped[date | None]
    lease_end: Mapped[date | None]
    rent_per_year: Mapped[Decimal | None] = mapped_column(Numeric(12, 2))
    advance: Mapped[Decimal | None] = mapped_column(Numeric(12, 2))
    planting_date: Mapped[date | None]
    plant_count: Mapped[int | None]
    kg_per_plant: Mapped[Decimal] = mapped_column(Numeric(5, 2), default=Decimal("1.3"))
    variety: Mapped[str] = mapped_column(String(60), default="Mauritius")
    notes: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())

    jobs_done: Mapped[list["JobDone"]] = relationship(back_populates="plot", cascade="all, delete-orphan")


class JobDone(Base):
    """A crop-calendar job ticked as done. job_key comes from services.crop, e.g. 'spray-0'."""

    __tablename__ = "job_done"
    __table_args__ = (UniqueConstraint("plot_id", "job_key"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    plot_id: Mapped[int] = mapped_column(ForeignKey("plots.id", ondelete="CASCADE"), index=True)
    job_key: Mapped[str] = mapped_column(String(40))
    done_on: Mapped[date]
    notes: Mapped[str | None] = mapped_column(Text)

    plot: Mapped[Plot] = relationship(back_populates="jobs_done")
