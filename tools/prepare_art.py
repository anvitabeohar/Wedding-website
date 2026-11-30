"""Prepare the artwork for the site from the originals in assets/.

- Event art: trims the empty blue margin around each illustration (keeping a
  small breathing margin, and keeping art that bleeds off an edge flush to that
  edge) and writes assets/events/framed/<name>.webp. The site shows these with
  object-fit: contain on the same blue, so nothing gets cropped.
- Procession art: keys out the blue background to transparency and trims,
  writing assets/cutouts/<name>.webp, so the doli and baraat can overlap.

Re-run after replacing any original with a higher-resolution file:
    python3 tools/prepare_art.py
"""
from pathlib import Path
from PIL import Image, ImageChops, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
BLUE = (0x1B, 0x47, 0xB0)
MAX_SIDE = 1200  # cap output size; originals smaller than this are kept as is


def content_box(im, thresh=40):
    bg = Image.new("RGB", im.size, BLUE)
    mask = ImageChops.difference(im, bg).convert("L").point(lambda v: 255 if v > thresh else 0)
    return mask.getbbox()


def pad_box(box, size, pad):
    """Grow the box by `pad` of the image size, except on edges the art bleeds off."""
    w, h = size
    l, t, r, b = box
    px, py = int(w * pad), int(h * pad)
    return (0 if l <= 2 else max(0, l - px), 0 if t <= 2 else max(0, t - py),
            w if r >= w - 2 else min(w, r + px), h if b >= h - 2 else min(h, b + py))


def shrink(im):
    if max(im.size) > MAX_SIDE:
        im = im.copy()
        im.thumbnail((MAX_SIDE, MAX_SIDE), Image.LANCZOS)
    return im


def frame_event(name):
    im = Image.open(ROOT / f"assets/events/{name}.jpg").convert("RGB")
    out = shrink(im.crop(pad_box(content_box(im), im.size, 0.05)))
    dest = ROOT / f"assets/events/framed/{name}.webp"
    dest.parent.mkdir(parents=True, exist_ok=True)
    out.save(dest, quality=88, method=6)
    print(dest.relative_to(ROOT), out.size)


def cutout(src, name):
    im = Image.open(ROOT / src).convert("RGB")
    # alpha ramps from 0 (pure stage blue) to 255 (clearly not blue): soft, fringe-free edges
    r, g, b = im.split()
    diff = ImageChops.difference(im, Image.new("RGB", im.size, BLUE)).convert("L")
    alpha = diff.point(lambda v: 0 if v < 24 else 255 if v > 44 else int((v - 24) * 255 / 20))
    # close pinholes that JPEG noise leaves inside the figures (dilate, then erode)
    alpha = alpha.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))
    rgba = im.copy()
    rgba.putalpha(alpha)
    rgba = shrink(rgba.crop(alpha.getbbox()))
    dest = ROOT / f"assets/cutouts/{name}.webp"
    dest.parent.mkdir(parents=True, exist_ok=True)
    rgba.save(dest, lossless=True, method=6)
    print(dest.relative_to(ROOT), rgba.size)


if __name__ == "__main__":
    for n in ("mehendi", "haldi", "sangeet", "phere"):
        frame_event(n)
    cutout("assets/doli-bride.jpg", "doli")
    cutout("assets/baraat-groom.jpg", "baraat")
