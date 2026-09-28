"""Phere card: the couple cut from the photo, set against the same scene dissolved into soft
painted light (guests become warm blurred shapes), then given the oil-paint finish."""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
from rembg import new_session, remove

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB'); w, h = im.size
seg = np.asarray(remove(im, session=new_session('u2net_human_seg'), only_mask=True)).astype(np.float32) / 255
# the bride's dark lehenga blends into the floor, so add her outline by hand
bride = Image.new('L', (w, h), 0)
ImageDraw.Draw(bride).polygon([(200, 150), (275, 150), (330, 260), (350, 420), (355, 540), (370, 760), (400, 1000), (420, 1100),
                               (300, 1115), (120, 1100), (80, 1070), (40, 1020), (30, 900), (60, 700), (80, 500), (110, 360), (160, 300), (190, 200)], fill=255)
m = np.maximum(seg > 0.45, np.asarray(bride) > 0)
m[:140, :] &= seg[:140, :] > 0.6          # only the turban survives above the bride's head
m[1030:, :170] = False                     # puja thali in the corner
m = nd.binary_fill_holes(nd.binary_closing(m, iterations=3))
lab, _ = nd.label(m); m = lab == np.bincount(lab.ravel())[1:].argmax() + 1
alpha = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2))

W, H = 1600, 1200
k = W / w
bg = im.resize((W, int(h * k)), Image.LANCZOS)
bg = bg.crop((0, int(h * k * 0.08), W, int(h * k * 0.08) + H)).filter(ImageFilter.GaussianBlur(70))
a = np.asarray(bg).astype(np.float32)
a = a * 0.72 + np.array([70, 30, 20]) * 0.28          # warm glaze
rng = np.random.default_rng(4)
yy, xx = np.mgrid[0:H, 0:W]
for _ in range(22):                                    # lamp-light bokeh
    cx, cy, r = rng.uniform(0, W), rng.uniform(0, H * 0.7), rng.uniform(18, 46)
    a += (np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * r * r)) * rng.uniform(40, 110))[..., None] * np.array([1, 0.72, 0.35])
bg = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

s = 1150 / h
couple = im.resize((int(w * s), 1150), Image.LANCZOS); al = alpha.resize(couple.size, Image.LANCZOS)
x0 = (W - couple.width) // 2 + 30
shadow = Image.new('L', (W, H), 0); shadow.paste(al.filter(ImageFilter.GaussianBlur(24)), (x0 + 14, 60))
bg = Image.composite(Image.new('RGB', (W, H), (40, 10, 10)), bg, shadow.point(lambda v: v * 0.45))
bg.paste(couple, (x0, 50), al)
bg.save(out)
