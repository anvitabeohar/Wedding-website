"""Cut reference paintings out of their backgrounds into transparent WebP files.

Each job either:
  - crop:  keep a rectangle as-is (full paintings), or
  - key:   remove a flat background colour connected to a seed (the border by default),
           optionally keeping only the connected object under `pick` (for sticker sheets).
Usage: python3 tools/refs/cutout.py <images dir> <out dir>
"""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

SRC, OUT = sys.argv[1], sys.argv[2]

JOBS = [
    # name, source, mode, options
    ('hawa-mahal', '9.webp', 'key', dict(box=(60, 80, 1140, 1010), tol=38)),
    ('elephant-blue', '7.webp', 'key', dict(box=(280, 1360, 850, 1900), pick=(560, 1650), tol=40)),
    ('pichwai-tree', '13.webp', 'key', dict(tol=40)),
    ('cow-calf', '15.webp', 'key', dict(box=(240, 1000, 880, 1640), tol=26, erase=[(580, 1000, 650, 1168)], shave=7)),
    ('cow-lotus', '5.webp', 'key', dict(box=(250, 560, 870, 1440), tol=22, shave=6)),
    ('gond-peacock', '11.webp', 'crop', dict(box=(86, 256, 1040, 1625))),
    ('gond-deer', '12.webp', 'crop', dict(box=(0, 0, 736, 1140))),
    ('gond-fish', '10.webp', 'crop', dict(box=(0, 150, 1125, 1830))),
    ('pichwai-cows-red', '14.webp', 'crop', dict(box=(0, 0, 736, 1151))),
]

MIRROR = {'elephant-blue', 'pichwai-tree', 'cow-calf'}

def key_out(im, box=None, tol=30, pick=None, erase=(), shave=0):
    if erase:
        im = im.copy(); px = im.load(); bgc = px[5, 5]
        for x0, y0, x1, y1 in erase:
            for x in range(x0, x1):
                for y in range(y0, y1): px[x, y] = bgc
    if box: im = im.crop(box)
    a = np.asarray(im.convert('RGB')).astype(np.int16)
    h, w, _ = a.shape
    border = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    bg = np.median(border, axis=0)
    close = np.sqrt(((a - bg) ** 2).sum(-1)) < tol
    # background = "close" pixels connected to the image border
    lab, _ = ndimage.label(close)
    edge_labels = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bgmask = np.isin(lab, list(edge_labels))
    fg = ~bgmask
    fg = ndimage.binary_opening(fg, iterations=1)
    if pick:
        px, py = pick[0] - (box[0] if box else 0), pick[1] - (box[1] if box else 0)
        lab2, _ = ndimage.label(ndimage.binary_closing(fg, iterations=4))
        fg = fg & (lab2 == lab2[py, px])
    fg = ndimage.binary_fill_holes(ndimage.binary_closing(fg, iterations=2)) if pick else fg
    if shave: fg = ndimage.binary_erosion(fg, iterations=shave)  # drop the white sticker border
    alpha = Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
    out = im.convert('RGBA'); out.putalpha(alpha)
    return out.crop(out.getbbox())

for name, src, mode, o in JOBS:
    im = Image.open(f'{SRC}/{src}')
    res = im.crop(o['box']).convert('RGB') if mode == 'crop' else key_out(im, **o)
    res.save(f'{OUT}/{name}.webp', quality=86, method=6)
    if name in MIRROR: res.transpose(Image.FLIP_LEFT_RIGHT).save(f'{OUT}/{name}-r.webp', quality=86, method=6)
    print(name, res.size)
