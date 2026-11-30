"""Prepare the illustrations for the site from the originals in assets/.

For each illustration this:
  1. keys out the blue background (#1B47B0) to transparency, removing the blue
     fringe from soft edges,
  2. optionally recolours it (--palette scroll) into the earthy painted-scroll
     palette (Poppy, Terracotta, White sand, Ashwagandha, Grass, Wine, Elderberry)
     with a soft colour map that keeps the line work and shading. By default the
     illustrations keep their original colours,
  3. trims it to the artwork and writes assets/art/<name>.webp (lossless, with alpha).

Better versions of an illustration go in assets/originals/ and are used instead:
  assets/originals/<name>.png  transparent background, used as is (no keying)
  assets/originals/<name>.jpg  on a plain white background; the white that touches
                               the edge of the picture is removed (enclosed cream areas
                               inside the figures are kept)

Re-run after replacing any original:
    python3 tools/prepare_art.py                    # original colours (the site's current look)
    python3 tools/prepare_art.py --palette scroll   # recoloured into the painted-scroll palette
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
BLUE = np.array([0x1B, 0x47, 0xB0], float)
MAX_SIDE = 1600

SOURCES = {
    "doli": "assets/doli-bride.jpg",
    "baraat": "assets/baraat-groom.jpg",
    "mehendi": "assets/events/mehendi.jpg",
    "haldi": "assets/events/haldi.jpg",
    "sangeet": "assets/events/sangeet.jpg",
    "phere": "assets/events/phere.jpg",
    # drawn for the site as an SVG; rendered to assets/originals/reception.png by tools/render_svg.js
    "reception": "assets/originals/reception.png",
}

# Site palette, plus two tints/shades of it for highlights and line work.
POPPY, TERRACOTTA, SAND = "#D6533F", "#87332B", "#E5C1A1"
ASHWAGANDHA, GRASS, WINE, ELDERBERRY = "#5C4E16", "#84752F", "#863B56", "#5B1B3A"
SAND_LIGHT, INK = "#F4E4D2", "#2A0E1B"

# Colours that occur in the original artwork -> palette colour they become.
COLOUR_MAP = [
    ((254, 246, 227), SAND_LIGHT),  # cream (skin, white garments)
    ((253, 238, 211), SAND_LIGHT),
    ((246, 235, 220), SAND_LIGHT),
    ((239, 224, 171), SAND_LIGHT),
    ((194, 189, 170), "#D8BFA8"),   # pale grey
    ((228, 176, 93), SAND),         # gold
    ((239, 207, 86), SAND),         # yellow
    ((236, 208, 149), SAND),
    ((188, 166, 109), SAND),
    ((168, 192, 224), SAND),        # pale blue (doli interior)
    ((131, 158, 135), GRASS),       # sage green garments
    ((130, 169, 145), GRASS),
    ((65, 144, 116), GRASS),        # teal
    ((159, 117, 63), GRASS),        # brown-gold
    ((164, 146, 99), GRASS),
    ((41, 122, 98), ASHWAGANDHA),   # dark teal
    ((88, 103, 82), ASHWAGANDHA),   # dark sage
    ((128, 112, 70), ASHWAGANDHA),  # olive
    ((206, 45, 48), POPPY),         # red
    ((222, 115, 98), POPPY),        # coral
    ((209, 95, 145), WINE),         # pink
    ((169, 49, 100), WINE),         # magenta
    ((110, 80, 70), TERRACOTTA),    # mehendi brown
    ((107, 35, 31), ELDERBERRY),    # maroon
    ((53, 57, 58), INK),            # charcoal
    ((33, 16, 22), INK),            # black outlines
]
SIGMA = 26.0     # how softly neighbouring source colours blend
DETAIL = 0.45    # how much of each pixel's offset from its source colour is kept (shading)


def hex_rgb(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)


ANCHORS = np.array([a for a, _ in COLOUR_MAP], float)
TARGETS = np.array([hex_rgb(t) for _, t in COLOUR_MAP])


def key_out_blue(rgb):
    """Alpha from distance to the stage blue; un-mix the blue from soft edges."""
    dist = np.abs(rgb - BLUE) @ np.array([0.299, 0.587, 0.114])  # luminance of the difference
    alpha = np.clip((dist - 24) / 20, 0, 1)
    a_img = Image.fromarray((alpha * 255).astype(np.uint8))
    # close pinholes that JPEG noise leaves inside figures (dilate, then erode)
    a_img = a_img.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))
    alpha = np.asarray(a_img, float) / 255
    a = np.maximum(alpha, 1e-3)[..., None]
    rgb = np.clip((rgb - (1 - a) * BLUE) / a, 0, 255)
    return rgb, alpha


def key_out_white(rgb):
    """Remove the white background: near-white pixels connected to the picture's edge."""
    h, w, _ = rgb.shape
    mn = rgb.min(axis=2)
    near = Image.fromarray(np.where(mn > 236, 255, 0).astype(np.uint8)).copy()  # copy: writable
    for x, y in [(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)]:
        if near.getpixel((x, y)) == 255:
            ImageDraw.floodfill(near, (x, y), 128)
    bg = np.asarray(near) == 128
    # soft edge: in a 2px ring around the background, alpha follows how un-white the pixel is
    ring = np.asarray(Image.fromarray(bg.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(5))) > 0
    alpha = np.ones((h, w))
    alpha[ring] = np.clip((255 - mn[ring]) / 60, 0, 1)
    alpha[bg] = 0
    a = np.maximum(alpha, 1e-3)[..., None]
    rgb = np.clip((rgb - (1 - a) * 255) / a, 0, 255)  # un-mix the white from soft edges
    return rgb, alpha


def recolour(rgb):
    flat = rgb.reshape(-1, 3)
    out = np.empty_like(flat)
    for i in range(0, len(flat), 65536):  # in chunks, to keep memory small
        c = flat[i:i + 65536]
        d2 = ((c[:, None, :] - ANCHORS[None]) ** 2).sum(-1)
        w = np.exp(-(d2 - d2.min(1, keepdims=True)) / (2 * SIGMA ** 2))
        w /= w.sum(1, keepdims=True)
        out[i:i + 65536] = (w[..., None] * (TARGETS[None] + DETAIL * (c[:, None, :] - ANCHORS[None]))).sum(1)
    return np.clip(out, 0, 255).reshape(rgb.shape)


def prepare(name, src):
    png, jpg = ROOT / f"assets/originals/{name}.png", ROOT / f"assets/originals/{name}.jpg"
    if png.exists():
        im = np.asarray(Image.open(png).convert("RGBA"), float)
        rgb, alpha = im[..., :3], im[..., 3] / 255
    elif jpg.exists():
        rgb, alpha = key_out_white(np.asarray(Image.open(jpg).convert("RGB"), float))
    else:
        rgb, alpha = key_out_blue(np.asarray(Image.open(ROOT / src).convert("RGB"), float))
    if RECOLOUR:
        rgb = recolour(rgb)
    rgba = np.dstack([rgb, alpha * 255]).astype(np.uint8)
    img = Image.fromarray(rgba, "RGBA")
    img = img.crop(img.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox())
    if max(img.size) > MAX_SIDE:
        img.thumbnail((MAX_SIDE, MAX_SIDE), Image.LANCZOS)
    dest = ROOT / f"assets/art/{name}.webp"
    dest.parent.mkdir(parents=True, exist_ok=True)
    img.save(dest, quality=90, alpha_quality=100, method=6)  # lossy colour, exact edges
    print(dest.relative_to(ROOT), img.size)


RECOLOUR = "--palette" in sys.argv and sys.argv[sys.argv.index("--palette") + 1] == "scroll"

if __name__ == "__main__":
    for n, s in SOURCES.items():
        prepare(n, s)
