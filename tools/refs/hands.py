"""Split the lotus-hands painting into layers for the opening scene:
   background (text and both hands painted out), left hand + lotus, right arm.
Usage: python3 tools/refs/hands.py <source.webp> <out dir> <preview dir>"""
import sys, numpy as np, cv2
from PIL import Image, ImageDraw
from scipy import ndimage as nd

src, out, prev = sys.argv[1:4]
im = Image.open(src).convert('RGB').crop((306, 264, 884, 1024))   # the card itself, 578 x 760
a = np.asarray(im).copy(); h, w, _ = a.shape
hsv = cv2.cvtColor(a, cv2.COLOR_RGB2HSV).astype(int)
H, S, V = hsv[..., 0], hsv[..., 1], hsv[..., 2]

def poly(pts):
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).polygon(pts, fill=255); return np.asarray(m) > 0

# --- text: light, low-saturation strokes (and the pink script) inside the text blocks
text = np.zeros((h, w), bool)
for x0, y0, x1, y1 in [(230, 78, 355, 112), (130, 118, 450, 242), (160, 448, 415, 492), (170, 500, 425, 550), (160, 605, 410, 690)]:
    box = np.zeros((h, w), bool); box[y0:y1, x0:x1] = True
    local = cv2.GaussianBlur(a, (0, 0), 6).astype(int)
    brighter = (a.astype(int).sum(-1) - local.sum(-1)) > 28
    pinkish = (H > 150) & (S > 60)
    text |= box & (brighter | pinkish)
text = nd.binary_dilation(text, iterations=2)

# --- hands traced by hand (card coordinates)
left = poly([(0, 400), (40, 404), (100, 402), (122, 390), (148, 370), (170, 360), (196, 358), (212, 366), (218, 386), (215, 410),
             (206, 430), (190, 442), (150, 449), (110, 459), (60, 467), (0, 471)])
left |= poly([(163, 322), (172, 303), (198, 296), (226, 301), (240, 318), (238, 342), (226, 358), (200, 364), (177, 358), (165, 342)])
stem_zone = poly([(220, 354), (232, 354), (238, 398), (226, 400)])
dark = cv2.GaussianBlur(a, (0, 0), 4).astype(int).sum(-1) - a.astype(int).sum(-1) > 18
left |= stem_zone & nd.binary_dilation(dark, iterations=1)   # only the painted stem, not the water around it
right = poly([(256, 346), (266, 322), (277, 301), (300, 294), (332, 299), (362, 314), (400, 320), (440, 316), (480, 310),
              (520, 303), (578, 298), (578, 376), (520, 386), (468, 384), (420, 374), (380, 364), (345, 362), (318, 360), (292, 358), (272, 356)])

# --- background: thin text is inpainted; the big hand-shaped holes are filled by copying the river
# from the same row (the water runs in horizontal bands, so this keeps its texture)
bg = cv2.inpaint(a, (text * 255).astype(np.uint8), 7, cv2.INPAINT_TELEA)
hole = nd.binary_dilation(left | right, iterations=7)
fillsrc = bg.copy()
drape = (H >= 18) & (H <= 34) & (S > 110) & (V > 120) & (np.arange(w)[None, :] > 380)
bad = hole | nd.binary_dilation(drape, iterations=6)
for y in range(h):
    xs = np.nonzero(hole[y])[0]
    if not len(xs): continue
    # widest stretch of clean river/sky in this row (or the nearest row that has one)
    for dy in range(0, 40):
        yy = min(h - 1, y + dy) if dy % 2 else max(0, y - dy)
        okrow = ~bad[yy]
        runs, start = [], None
        for x in range(w + 1):
            if x < w and okrow[x]:
                start = x if start is None else start
            elif start is not None:
                runs.append((start, x)); start = None
        if runs and max(r[1] - r[0] for r in runs) >= 24: break
    r0, r1 = max(runs, key=lambda r: r[1] - r[0])
    span = np.arange(r0, r1)
    n = len(span)
    for i, x in enumerate(xs):
        k = i % (2 * n); j = k if k < n else 2 * n - 1 - k   # mirror-tile the clean stretch
        fillsrc[y, x] = bg[yy, span[j]]
fillsrc = cv2.GaussianBlur(fillsrc, (0, 0), 1.3)
soft = cv2.GaussianBlur((hole * 255).astype(np.uint8), (0, 0), 5)[..., None] / 255.0
bg = (bg * (1 - soft) + fillsrc * soft).astype(np.uint8)

def layer(mask, pad_left=0, pad_right=0):
    """Crop the masked region; arms that leave the frame are extended past it by repeating
    their edge columns, so they can slide without showing a gap."""
    al = cv2.GaussianBlur((mask * 255).astype(np.uint8), (0, 0), 0.9)
    rgba = np.dstack([a, al])
    ys, xs = np.nonzero(mask)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    c = rgba[y0:y1, x0:x1]
    if pad_left: c = np.concatenate([np.repeat(c[:, 2:3], pad_left, 1), c], 1)
    if pad_right: c = np.concatenate([c, np.repeat(c[:, -24:-23], pad_right, 1)], 1)
    return Image.fromarray(c), (int(x0) - pad_left, int(y0))

S2 = 2   # deliver at 2x
def up(img): return img.resize((img.width * S2, img.height * S2), Image.LANCZOS)
up(Image.fromarray(bg)).save(f'{prev}/bg.png')
L, lpos = layer(left, pad_left=700); R, rpos = layer(right, pad_right=700)
up(L).save(f'{out}/hand-left.webp', quality=90, method=6); up(R).save(f'{out}/hand-right.webp', quality=90, method=6)
print('card', w * S2, h * S2, 'left', lpos, L.size, 'right', rpos, R.size)
# preview of masks
ov = a.copy(); ov[text] = [255, 0, 255]; ov[left] = ov[left] // 2 + [120, 0, 0]; ov[right] = ov[right] // 2 + [0, 0, 120]
Image.fromarray(ov.astype(np.uint8)).save(f'{prev}/masks.png')
