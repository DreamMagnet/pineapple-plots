from datetime import datetime

from app.schemas.common import ORMModel


class PhotoOut(ORMModel):
    id: int
    plot_id: int
    caption: str | None
    created_at: datetime
