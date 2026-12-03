from fastapi import APIRouter, HTTPException, Response, UploadFile, status
from sqlalchemy import select

from app.api.deps import DB, CurrentUser
from app.api.routes.plots import get_plot
from app.core.config import get_settings
from app.models import Photo
from app.schemas.photo import PhotoOut
from app.services.photos import shrink_to_jpeg

router = APIRouter(tags=["photos"])
MAX_UPLOAD = 15 * 1024 * 1024


@router.get("/plots/{plot_id}/photos", response_model=list[PhotoOut])
def list_photos(plot_id: int, db: DB, _: CurrentUser):
    return list(db.scalars(select(Photo).where(Photo.plot_id == plot_id).order_by(Photo.id.desc())))


@router.post("/plots/{plot_id}/photos", response_model=PhotoOut, status_code=status.HTTP_201_CREATED)
async def upload_photo(plot_id: int, file: UploadFile, db: DB, _: CurrentUser, caption: str | None = None):
    get_plot(db, plot_id)
    raw = await file.read()
    if len(raw) > MAX_UPLOAD:
        raise HTTPException(status.HTTP_413_CONTENT_TOO_LARGE, "Photo is too large")
    try:
        data = shrink_to_jpeg(raw, get_settings().max_photo_px)
    except Exception as exc:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Not an image") from exc
    photo = Photo(plot_id=plot_id, caption=caption, data=data)
    db.add(photo)
    db.commit()
    return photo


@router.get("/photos/{photo_id}")
def get_photo(photo_id: int, db: DB, _: CurrentUser):
    photo = db.get(Photo, photo_id)
    if not photo:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Not found")
    return Response(photo.data, media_type=photo.content_type, headers={"Cache-Control": "private, max-age=86400"})


@router.delete("/photos/{photo_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_photo(photo_id: int, db: DB, _: CurrentUser):
    photo = db.get(Photo, photo_id)
    if photo:
        db.delete(photo)
        db.commit()
