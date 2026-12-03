from io import BytesIO

from PIL import Image, ImageOps


def shrink_to_jpeg(raw: bytes, max_px: int) -> bytes:
    """Rotate by EXIF, scale the long side to max_px, and save as JPEG."""
    img = ImageOps.exif_transpose(Image.open(BytesIO(raw)))
    img.thumbnail((max_px, max_px))
    out = BytesIO()
    img.convert("RGB").save(out, "JPEG", quality=82, optimize=True)
    return out.getvalue()
