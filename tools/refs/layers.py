"""Split each event picture into depth layers for the 3D walk-through.

For every scene we produce
  <name>-bg.webp    the painting with its subject removed, widened to 16:10 with painted-in sides
  <name>-fg.webp    the subject (the couple, the peacock, the deer) cut out on transparency
Both come from the oil-painted version of the picture so they match exactly.

Usage: python3 tools/refs/layers.py <source images dir> <out dir> [scene ...]
"""
import sys, subprocess, tempfile, os
import numpy as np, cv2
from PIL import Image, ImageFilter
from scipy import ndimage as nd
from rembg import new_session, remove

SRC, OUT = sys.argv[1], sys.argv[2]
ONLY = set(sys.argv[3:])
HERE = os.path.dirname(os.path.abspath(__file__))
OIL = os.path.join(HERE, '..', 'art', 'oil.py')

SCENES = {
    # name: (source file, crop box or None, segmentation model, oil strength)
    'haldi': ('18.webp', None, None, 0.75),
    'sangeet': ('11.webp', (86, 256, 1040, 1625), 'u2net', 0.9),
    'phere': ('17.webp', None, 'u2net_human_seg', 1.0),
    'reception': ('20.webp', None, 'u2net_human_seg', 0.8),
    'jabalpur': ('12.webp', (0, 0, 736, 1140), None, 0.9),
}
sessions = {}

def oil(img, strength):
    with tempfile.TemporaryDirectory() as t:
        a, b = f'{t}/a.png', f'{t}/b.png'
        img.save(a)
        subprocess.run([sys.executable, OIL, a, b, '--strength', str(strength)], check=True)
        return Image.open(b).convert('RGB')

def mask_of(img, model, name):
    s = sessions.setdefault(model, new_session(model))
    m = np.asarray(remove(img, session=s, only_mask=True)).astype(np.float32) / 255
    m = m > 0.5
    if name == 'phere':      # the bride's dark lehenga melts into the floor; add her by hand (see phere.py)
        from PIL import ImageDraw
        w, h = img.size; k = w / 720
        extra = Image.new('L', (w, h), 0)
        pts = [(200, 150), (275, 150), (330, 260), (350, 420), (355, 540), (370, 760), (400, 1000), (420, 1100),
               (300, 1115), (120, 1100), (80, 1070), (40, 1020), (30, 900), (60, 700), (80, 500), (110, 360), (160, 300), (190, 200)]
        ImageDraw.Draw(extra).polygon([(x * k, y * k) for x, y in pts], fill=255)
        m |= np.asarray(extra) > 0
        m[int(1030 * k):, :int(170 * k)] = False
    if name == 'reception':  # seen from above, the bride's lehenga is a red disc the person model misses
        k = img.size[1] / 1104
        hsv = cv2.cvtColor(np.asarray(img), cv2.COLOR_RGB2HSV).astype(int)
        yy, xx = np.mgrid[0:img.size[1], 0:img.size[0]]
        disc = ((xx - 288 * k) / (165 * k)) ** 2 + ((yy - 925 * k) / (160 * k)) ** 2 < 1
        body = (((hsv[..., 0] < 10) | (hsv[..., 0] > 160)) & (hsv[..., 1] > 120)) | ((hsv[..., 0] > 10) & (hsv[..., 0] < 30) & (hsv[..., 1] > 130))
        body = nd.binary_opening(body, iterations=2)
        lab2, _ = nd.label(nd.binary_closing(body & disc, iterations=6))
        body = lab2 == np.bincount(lab2.ravel())[1:].argmax() + 1
        m |= nd.binary_fill_holes(nd.binary_closing(body, iterations=22) & disc)
    m = nd.binary_fill_holes(nd.binary_closing(m, iterations=3))
    lab, n = nd.label(m)
    if n:
        sizes = np.bincount(lab.ravel())[1:]
        keep = [i + 1 for i, c in enumerate(sizes) if c > sizes.max() * 0.03]   # the couple may be two blobs
        m = np.isin(lab, keep)
    return m

def widen(img, aspect=1.6):
    """Extend a portrait painting to a wide canvas: mirrored, blurred, darkened sides that melt into it."""
    w, h = img.size
    W = max(w, int(h * aspect))
    if W == w: return img
    a = np.asarray(img).astype(np.float32)
    pad = (W - w) // 2
    canvas = cv2.copyMakeBorder(a, 0, 0, pad, W - w - pad, cv2.BORDER_REFLECT)
    blurred = cv2.GaussianBlur(canvas, (0, 0), 70) * 0.72
    x = np.arange(W) - pad
    t = np.clip(np.minimum(x, w - x) / (w * 0.08), 0, 1)[None, :, None]   # 1 inside the original, fades at its edges
    out = blurred * (1 - t) + canvas * t
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))

def fill_hole(a, m):
    """Paint the subject out of the background (it sits behind the subject layer, so only edges show)."""
    small = cv2.resize(a, None, fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA)
    ms = cv2.resize(nd.binary_dilation(m, iterations=10).astype(np.uint8) * 255, small.shape[1::-1], interpolation=cv2.INTER_NEAREST)
    filled = cv2.inpaint(small, ms, 9, cv2.INPAINT_TELEA)
    filled = cv2.GaussianBlur(cv2.resize(filled, a.shape[1::-1], interpolation=cv2.INTER_CUBIC), (0, 0), 6)
    soft = cv2.GaussianBlur(nd.binary_dilation(m, iterations=12).astype(np.float32), (0, 0), 8)[..., None]
    return (a * (1 - soft) + filled * soft).astype(np.uint8)

for name, (src, box, model, strength) in SCENES.items():
    if ONLY and name not in ONLY: continue
    img = Image.open(f'{SRC}/{src}').convert('RGB')
    if box: img = img.crop(box)
    # work at a fixed height so every scene has similar detail
    H = 1500
    img = img.resize((round(img.width * H / img.height), H), Image.LANCZOS)
    if model is None:
        m = np.ones(img.size[::-1], bool); m[:6] = m[-6:] = False; m[:, :6] = m[:, -6:] = False
    else:
        m = mask_of(img, model, name)
    painted = oil(img, strength)
    a = np.asarray(painted)
    alpha = cv2.GaussianBlur(m.astype(np.uint8) * 255, (0, 0), 1.2 if model else 40)
    ys, xs = np.nonzero(m)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    fg = Image.fromarray(np.dstack([a, alpha])[y0:y1, x0:x1])
    fg.save(f'{OUT}/{name}-fg.webp', quality=88, method=6)
    bg = widen(Image.fromarray(fill_hole(a, m) if model else cv2.GaussianBlur(a, (0, 0), 30)))
    bg = oil(bg, 0.45)                     # one more light pass so the widened sides look painted too
    bg.save(f'{OUT}/{name}-bg.webp', quality=84, method=6)
    # where the subject sits in the (widened) background, as fractions: used to place the fg plane
    pad = (bg.width - img.width) / 2
    print(f"{name}: bg {bg.size} fg {fg.size} rect x={(x0 + pad) / bg.width:.4f} y={y0 / bg.height:.4f} w={(x1 - x0) / bg.width:.4f} h={(y1 - y0) / bg.height:.4f}")
