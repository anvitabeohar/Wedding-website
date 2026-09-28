"""Oil-paint finish for rendered artwork.

Pipeline: Kuwahara smoothing (flat, blocky paint patches) -> brush strokes that follow the image's
edge flow (line integral convolution of noise along the structure tensor) -> impasto lighting ->
canvas weave -> warm varnish and vignette.
Usage: python3 tools/art/oil.py in.png out.webp [--strength 1.0]
"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd

def kuwahara(img, r):
    """Classic 4-quadrant Kuwahara on float RGB, variance measured on luminance."""
    lum = img @ np.array([0.299, 0.587, 0.114])
    k = r + 1
    means, vars_ = [], []
    for dy in (-1, 1):
        for dx in (-1, 1):
            # uniform filter over a (k x k) window, shifted into each quadrant
            sh = (dy * r / 2, dx * r / 2)
            m = np.stack([nd.shift(nd.uniform_filter(img[..., c], k), sh, order=0, mode='nearest') for c in range(3)], -1)
            ml = nd.shift(nd.uniform_filter(lum, k), sh, order=0, mode='nearest')
            m2 = nd.shift(nd.uniform_filter(lum * lum, k), sh, order=0, mode='nearest')
            means.append(m); vars_.append(m2 - ml * ml)
    idx = np.argmin(np.stack(vars_), 0)
    out = np.zeros_like(img)
    for i, m in enumerate(means): out[idx == i] = m[idx == i]
    return out

def flow(lum, sigma, rest_angle=0.08):
    """Stroke direction: along edges where the image has structure, a calm near-horizontal
    direction in flat areas (so skies get long sweeping strokes instead of swirls)."""
    gx, gy = nd.sobel(lum, 1), nd.sobel(lum, 0)
    jxx, jyy, jxy = (nd.gaussian_filter(a, sigma) for a in (gx * gx, gy * gy, gx * gy))
    ang = 0.5 * np.arctan2(2 * jxy, jxx - jyy) + np.pi / 2
    tr = jxx + jyy
    coh = np.sqrt((jxx - jyy) ** 2 + 4 * jxy ** 2) / (tr + 1e-9)
    wgt = np.clip(coh * np.clip(tr / (np.percentile(tr, 80) + 1e-9), 0, 1) * 1.5, 0, 1)
    wgt = nd.gaussian_filter(wgt, sigma)
    # blend as doubled-angle vectors so opposite directions don't cancel
    c = wgt * np.cos(2 * ang) + (1 - wgt) * np.cos(2 * rest_angle)
    s_ = wgt * np.sin(2 * ang) + (1 - wgt) * np.sin(2 * rest_angle)
    a = 0.5 * np.arctan2(s_, c)
    return np.cos(a), np.sin(a)

def lic(noise, vx, vy, L):
    h, w = noise.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    acc = noise.copy(); n = 1
    for sgn in (1, -1):
        px, py = xx.copy(), yy.copy()
        for _ in range(L):
            ix, iy = np.clip(px, 0, w - 1).astype(int), np.clip(py, 0, h - 1).astype(int)
            px += sgn * vx[iy, ix]; py += sgn * vy[iy, ix]
            acc += nd.map_coordinates(noise, [py, px], order=1, mode='reflect'); n += 1
    return acc / n

def oil(src, strength=1.0, seed=3):
    rng = np.random.default_rng(seed)
    im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32) / 255
    h, w, _ = im.shape
    s = w / 1600  # parameters are tuned for a 1600px-wide image
    # tonal mottling: layered, uneven paint in large flat areas
    mott = nd.gaussian_filter(rng.standard_normal((h, w)), 28 * s)
    mott /= mott.std() + 1e-6
    mott2 = nd.gaussian_filter(rng.standard_normal((h, w)), 9 * s); mott2 /= mott2.std() + 1e-6
    im = im * (1 + (0.05 * mott + 0.025 * mott2)[..., None] * strength) + (0.02 * mott)[..., None] * np.array([0.6, 0.3, -0.4])
    im = np.clip(im, 0, 1)
    r1, r2 = max(2, round(3 * s * strength)), max(2, round(4 * s * strength))
    p = kuwahara(kuwahara(im, r1), r2)
    p = 0.72 * p + 0.28 * nd.gaussian_filter(im, (1.0, 1.0, 0))  # keep a hint of the drawing
    # atmosphere: a little of the heavily blurred image glazed over, plus warm light from the upper left
    p = 0.84 * p + 0.16 * nd.gaussian_filter(p, (26 * s, 26 * s, 0))
    yy0, xx0 = np.mgrid[0:h, 0:w]
    glow = np.exp(-(((xx0 / w - 0.22) ** 2) / 0.18 + ((yy0 / h - 0.15) ** 2) / 0.12))
    p += (0.07 * strength * glow)[..., None] * np.array([1.0, 0.85, 0.55])
    lum = p @ np.array([0.299, 0.587, 0.114])
    vx, vy = flow(nd.gaussian_filter(lum, 2 * s), 6 * s)
    # brush strokes: coarse noise dragged along the flow
    noise = nd.zoom(rng.random((h // 5 + 1, w // 5 + 1)).astype(np.float32), 5, order=1)[:h, :w]
    strokes = lic(noise, vx, vy, max(8, int(20 * s)))
    strokes = (strokes - strokes.mean()) / (strokes.std() + 1e-6)
    p *= 1 + 0.035 * strength * strokes[..., None]
    # impasto: light the stroke height field from the top-left
    height = nd.gaussian_filter(strokes, 1.0)
    shade = (nd.sobel(height, 1) * -0.6 + nd.sobel(height, 0) * -0.8) * 0.011 * strength
    p += shade[..., None]
    # canvas weave
    yy, xx = np.mgrid[0:h, 0:w]
    weave = np.sin(xx * 2.1 / s) * np.sin(yy * 2.1 / s) * 0.5 + nd.gaussian_filter(rng.standard_normal((h, w)), 0.7) * 0.5
    p *= 1 + 0.03 * weave[..., None]
    # varnish: gentle warm cast, slightly softened saturation, vignette
    g = p @ np.array([0.299, 0.587, 0.114])
    p = g[..., None] + (p - g[..., None]) * 0.92
    p = p * np.array([1.03, 1.0, 0.93]) + np.array([0.015, 0.008, -0.01])
    vy_, vx_ = (yy / h - 0.5), (xx / w - 0.5)
    p *= (1 - 0.22 * (vx_ ** 2 + vy_ ** 2) * 2)[..., None]
    return Image.fromarray((np.clip(p, 0, 1) * 255).astype(np.uint8))

if __name__ == '__main__':
    args = sys.argv[1:]
    st = float(args[args.index('--strength') + 1]) if '--strength' in args else 1.0
    oil(args[0], st).save(args[1], quality=88, method=6)
