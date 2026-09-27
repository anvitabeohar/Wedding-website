// The gatefold card front: a Jaipur haveli doorway in pink, sage and marigold.
// The composition is symmetric about x = 450, where the card splits open.
import { Doc, F, catmull, ellipse, fill, line, lineD, rect, rng, roundRect, smoothD, dotD, polar, lerp, resample } from '../lib/core.mjs';
import { C, shape, flower5, leafD, marigold } from '../lib/gond.mjs';
import {
  brassDefs, garland, tassel, jasmineStrand, rosette, stud, kalash, diyaStand, flowerVase, urli,
  jaalPattern, latticePattern, flowerChain, vine, valance, scallopTrim, cuspedArch, rose, bead,
} from '../lib/motifs.mjs';

export const DOOR = { W: 900, H: 1280 };

export function door() {
  const { W, H } = DOOR;
  const cx = W / 2;
  const doc = new Doc(W, H, { id: 'dr' });
  const r = rng(21);
  const { brass, flame, glow } = brassDefs(doc);
  const jaal = jaalPattern(doc, { w: 54, h: 70, opacity: 0.6 });
  const lattice = latticePattern(doc, { s: 22, bg: '#F7C6CB', line: '#D9546E' });
  doc.def(`<linearGradient id="drAlcove" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7DBE93"/><stop offset=".55" stop-color="#A9D8B6"/><stop offset="1" stop-color="#C7E6CE"/></linearGradient>`);
  doc.def(`<linearGradient id="drShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6B2A2A" stop-opacity=".22"/><stop offset="1" stop-color="#6B2A2A" stop-opacity="0"/></linearGradient>`);
  doc.def(`<linearGradient id="drDoorShade" x1="0" y1="0" x2="0" y2="1"><stop offset=".75" stop-color="#5A2E14" stop-opacity="0"/><stop offset="1" stop-color="#5A2E14" stop-opacity=".28"/></linearGradient>`);

  const P = (d, c, a) => fill(d, c, a);
  const L = (d, c, w, a) => line(d, c, w, a);

  /* ---- card & border ---- */
  doc.add(P(lineD(rect(0, 0, W, H), true), C.paper));
  const m = 18, bw = 40;
  doc.add(L(lineD(rect(m, m, W - 2 * m, H - 2 * m), true), C.rose, 1.4));
  doc.add(L(lineD(rect(m + bw, m + bw, W - 2 * (m + bw), H - 2 * (m + bw)), true), C.rose, 1.4));
  doc.add(L(lineD(rect(m + 4, m + 4, W - 2 * (m + 4), H - 2 * (m + 4)), true), C.green, 0.8));
  const bc = m + bw / 2;
  doc.add(flowerChain([bc, bc], [W - bc, bc], { rand: r }), flowerChain([bc, H - bc], [W - bc, H - bc], { rand: r }));
  doc.add(flowerChain([bc, bc], [bc, H - bc], { rand: r }), flowerChain([W - bc, bc], [W - bc, H - bc], { rand: r }));
  for (const [x, y] of [[bc, bc], [W - bc, bc], [bc, H - bc], [W - bc, H - bc]]) doc.add(flower5(x, y, 11, { petal: C.roseDeep, center: C.marigoldLight }));

  const X0 = 70, X1 = W - 70, Y0 = 70, Y1 = H - 70;
  doc.add(L(lineD(rect(X0 - 5, Y0 - 5, X1 - X0 + 10, Y1 - Y0 + 10), true), C.rose, 1));

  /* ---- cornice with garlands ---- */
  doc.add(P(lineD(rect(X0, Y0, X1 - X0, 190), true), '#F9D3D6'));
  doc.add(P(lineD(rect(X0, Y0, X1 - X0, 190), true), jaal, 'opacity=".5"'));
  doc.add(valance(X0, X1, Y0, 17, { fillC: '#E9899B', edge: C.roseDeep }));
  const hooks = (n, off = 0) => Array.from({ length: n + 1 }, (_, i) => X0 + off + (i * (X1 - X0)) / n);
  const h1 = hooks(7);
  for (let i = 0; i < h1.length - 1; i++) doc.add(garland([h1[i], 118], [h1[i + 1], 118], 24, { r: 7.4, pattern: 'ooy', rand: r }));
  const h2 = [X0, ...hooks(7).slice(0, -1).map((x) => x + (X1 - X0) / 14), X1];
  for (let i = 0; i < h2.length - 1; i++) doc.add(garland([h2[i], 150], [h2[i + 1], 150], 20, { r: 6, pattern: 'pw', rand: r }));
  for (let i = 0; i < h1.length - 1; i++) doc.add(garland([h1[i], 190], [h1[i + 1], 190], 20, { r: 7, pattern: 'dooy', rand: r }));
  h1.slice(1, -1).forEach((x) => doc.add(tassel(x, 190, { r: 5.4, pattern: 'yrw', rand: r })));
  h1.forEach((x) => doc.add(stud(x, 118, 4.2, brass), stud(x, 190, 3.6, brass)));

  /* ---- green band with vine ---- */
  const gy0 = 260, gy1 = 300;
  doc.add(P(lineD(rect(X0, gy0, X1 - X0, gy1 - gy0), true), C.green));
  doc.add(L(`M${X0} ${gy0 + 1}H${X1}M${X0} ${gy1 - 1}H${X1}`, C.greenDeep, 2.2));
  doc.add(L(`M${X0} ${gy0 + 5}H${X1}M${X0} ${gy1 - 5}H${X1}`, C.cream, 0.8));
  doc.add(vine(X0 + 6, X1 - 6, (gy0 + gy1) / 2, 7, { period: 58, stem: C.cream, leaf: '#F4EBC8', bloom: C.rose }));

  /* ---- wall ---- */
  const wy0 = gy1, wy1 = 1044;
  doc.add(P(lineD(rect(X0, wy0, X1 - X0, wy1 - wy0), true), '#EE9FAC'));
  doc.add(P(lineD(rect(X0, wy0, X1 - X0, wy1 - wy0), true), jaal));
  doc.add(P(lineD(rect(X0, wy0, X1 - X0, 26), true), 'url(#drShade)'));

  /* ---- great cusped arch & alcove ---- */
  const ySp = 612, halfW = 316, rise = 250;
  const arch = cuspedArch(cx, ySp, halfW, rise, 11, 0.55);
  const outer = cuspedArch(cx, ySp, halfW + 22, rise + 22, 11, 0.55).base;
  const band = [...outer, [cx + halfW + 22, wy1], [cx - halfW - 22, wy1]];
  doc.add(shape(band, { fill: '#F2A63F', stroke: C.marigoldDeep, sw: 1.6, amp: 0.4 }).svg);
  const alcove = [...arch.lobed, [cx + halfW, wy1], [cx - halfW, wy1]];
  const alc = shape(alcove, { fill: 'url(#drAlcove)', stroke: C.marigoldDeep, sw: 1.6, amp: 0.3, step: 3 });
  doc.add(alc.svg);
  // dotted line inside the band and beads along the crown
  const mid = cuspedArch(cx, ySp, halfW + 12, rise + 12, 11).base;
  doc.add(P(resample(mid, 9).map(([x, y]) => dotD(x, y, 1.9)).join(''), C.white));
  doc.add(L(`M${cx - halfW - 12} ${ySp}V${wy1}M${cx + halfW + 12} ${ySp}V${wy1}`, C.white, 3.4, 'stroke-dasharray="0 9"'));

  // jasmine curtain hanging from the lobed arch
  // lowest point where the lobed edge crosses a vertical line at x
  const edgeY = (x) => {
    let best = null;
    const e = arch.lobed;
    for (let i = 1; i < e.length; i++) {
      const [ax, ay] = e[i - 1], [bx, by] = e[i];
      if ((ax - x) * (bx - x) <= 0 && ax !== bx) {
        const y = ay + ((x - ax) * (by - ay)) / (bx - ax);
        if (best == null || y > best) best = y;
      }
    }
    return best;
  };
  void edgeY;
  // Lotus Gate fan: rings of petals radiating from above the door, outer rings first so inner ones overlap
  const fc = [cx, 470];
  let fan = '';
  const pinks = ['#C9587A', '#D96E8C', '#B8466A', '#E08BA2'];
  for (let ring = 0, R = 330; R > 40; ring++, R -= 32) {
    const n = Math.max(8, Math.round((Math.PI * R) / 30));
    for (let i = 0; i <= n; i++) {
      const a = Math.PI + (i / n) * Math.PI + (ring % 2 ? Math.PI / n / 2 : 0);
      const tip = polar(fc, R + 10, a), base = polar(fc, R - 40, a);
      const d = leafD(base, tip, 17);
      fan += fill(d, pinks[(i + ring) % pinks.length]) + line(d, '#6E2440', 0.9);
      fan += fill(leafD(lerp(base, tip, 0.45), lerp(base, tip, 0.95), 4.5), '#6FA27E', 'opacity=".85"');
      fan += line(lineD([lerp(base, tip, 0.2), lerp(base, tip, 0.9)]), '#F6C6D2', 0.7);
    }
  }
  fan += fill(dotD(fc[0], fc[1], 34), C.gold) + line(dotD(fc[0], fc[1], 34), C.goldDeep, 1.4) + fill(dotD(fc[0], fc[1], 24), C.marigoldLight);
  doc.add(doc.clipped(alc.d, fan));

  /* ---- side panels (left painted, right mirrored with other objects) ---- */
  const sides = [
    { x0: cx - halfW + 12, x1: 292, obj: 'left' },
    { x0: W - 292, x1: cx + halfW - 12, obj: 'right' },
  ];
  for (const s of sides) {
    const sx = (s.x0 + s.x1) / 2;
    // framed painting
    const fw = 70, fh = 96, fy = 540;
    const frame = [[sx - fw / 2, fy + fh], [sx - fw / 2, fy + 20], ...catmull([[sx - fw / 2, fy + 20], [sx - fw / 4, fy + 2], [sx, fy - 6], [sx + fw / 4, fy + 2], [sx + fw / 2, fy + 20]], false, 6), [sx + fw / 2, fy + fh]];
    doc.add(shape(frame, { fill: '#F4B3BD', stroke: C.roseDeep, sw: 1.4, amp: 0.2 }).svg);
    const inner = frame.map(([x, y]) => [sx + (x - sx) * 0.78, fy + fh - (fy + fh - y) * 0.86]);
    doc.add(shape(inner, { fill: '#DCEFE0', stroke: C.greenDeep, sw: 1, amp: 0.2 }).svg);
    doc.add(s.obj === 'left'
      ? flowerVase(sx, fy + fh - 8, 64, { brass, rand: r, bloom: C.red, bloom2: C.rose })
      : kalash(sx, fy + fh - 8, 46, { brass, rand: r }));
    // lattice dado
    const ly0 = 664, ly1 = 872;
    doc.add(P(lineD(rect(s.x0 + 4, ly0, s.x1 - s.x0 - 8, ly1 - ly0), true), lattice));
    doc.add(L(lineD(rect(s.x0 + 4, ly0, s.x1 - s.x0 - 8, ly1 - ly0), true), C.roseDeep, 1.4));
    doc.add(garland([s.x0 + 8, ly0 + 6], [s.x1 - 8, ly0 + 6], 16, { r: 5.4, pattern: 'oyr', rand: r }));
    // shelf
    doc.add(P(lineD(rect(s.x0 - 4, ly1, s.x1 - s.x0 + 8, 16), true), C.greenDeep), L(`M${s.x0 - 4} ${ly1 + 1}H${s.x1 + 4}`, C.greenLight, 1.6));
    doc.add(scallopTrim(s.x0 - 4, s.x1 + 4, ly1 + 16, 5, C.greenDeep));
    doc.add(P(lineD(rect(s.x0 + 4, ly1 + 24, s.x1 - s.x0 - 8, wy1 - ly1 - 24), true), '#F5B7C0'), L(lineD(rect(s.x0 + 4, ly1 + 24, s.x1 - s.x0 - 8, wy1 - ly1 - 24), true), C.roseDeep, 1.2));
    doc.add(garland([s.x0 + 10, ly1 + 40], [s.x1 - 10, ly1 + 40], 22, { r: 6.4, pattern: 'dooy', rand: r }));
    doc.add(garland([s.x0 + 10, ly1 + 88], [s.x1 - 10, ly1 + 88], 22, { r: 6.4, pattern: 'dooy', rand: r }));
    // objects on the shelf
    if (s.obj === 'left') {
      doc.add(flowerVase(sx - 26, ly1, 168, { brass, rand: r }));
      doc.add(urli(sx + 38, ly1, 50, { brass, rand: r }));
    } else {
      doc.add(kalash(sx - 24, ly1, 116, { brass, rand: r }));
      doc.add(diyaStand(sx + 40, ly1, 176, { brass, flame, glow }));
    }
  }

  /* ---- door surround ---- */
  const sx0 = 300, sx1 = 600, sy0 = 452;
  doc.add(P(lineD(rect(sx0, sy0, sx1 - sx0, wy1 - sy0), true), '#F6BCC4'));
  doc.add(L(lineD(rect(sx0, sy0, sx1 - sx0, wy1 - sy0), true), C.roseDeep, 1.8));
  doc.add(P(lineD(rect(sx0 + 8, sy0 + 8, sx1 - sx0 - 16, wy1 - sy0 - 8), true), C.green));
  doc.add(P(resample([[sx0 + 13, wy1], [sx0 + 13, sy0 + 13], [sx1 - 13, sy0 + 13], [sx1 - 13, wy1]], 8).map(([x, y]) => dotD(x, y, 1.6)).join(''), C.white));
  doc.add(P(lineD(rect(sx0 + 18, sy0 + 18, sx1 - sx0 - 36, wy1 - sy0 - 18), true), '#F9D0D4'));
  doc.add(L(lineD(rect(sx0 + 18, sy0 + 18, sx1 - sx0 - 36, wy1 - sy0 - 18), true), C.roseDeep, 1));

  // door opening (pointed arch)
  const dx0 = 334, dx1 = 566, dSp = 640, dTop = 548, dy1 = 1016;
  const archPts = catmull([[dx0, dSp], [dx0 + 6, dSp - 44], [dx0 + 34, dSp - 76], [cx - 50, dTop + 8], [cx, dTop], [cx + 50, dTop + 8], [dx1 - 34, dSp - 76], [dx1 - 6, dSp - 44], [dx1, dSp]], false, 10);
  const opening = [[dx0, dy1], ...archPts, [dx1, dy1]];
  // flowers in the spandrels between frame and arch
  for (const [x, y] of [[sx0 + 42, sy0 + 44], [sx1 - 42, sy0 + 44], [sx0 + 30, sy0 + 92], [sx1 - 30, sy0 + 92]]) {
    doc.add(flower5(x, y, 8, { petal: C.rose, center: C.marigoldLight }));
    doc.add(P(leafD([x, y + 8], [x - 9, y + 20], 3), C.green) + P(leafD([x, y + 8], [x + 9, y + 20], 3), C.green));
  }
  // plaque / little niche above the door
  const nx = cx, ny = 474;
  const niche = [[nx - 26, ny + 58], [nx - 26, ny + 18], ...catmull([[nx - 26, ny + 18], [nx - 14, ny + 4], [nx, ny - 4], [nx + 14, ny + 4], [nx + 26, ny + 18]], false, 6), [nx + 26, ny + 58]];
  doc.add(shape(niche, { fill: C.gold, stroke: C.goldDeep, sw: 1.2, amp: 0.1 }).svg);
  doc.add(shape(niche.map(([x, y]) => [nx + (x - nx) * 0.74, ny + 58 - (ny + 58 - y) * 0.84]), { fill: C.crimson, stroke: C.goldDeep, sw: 0.8, amp: 0.1 }).svg);
  doc.add(diyaStand(nx, ny + 52, 46, { brass, flame, glow }));

  // the doors
  const dop = shape(opening, { fill: C.wood, stroke: C.woodDeep, sw: 2.4, amp: 0.2, step: 3 });
  doc.add(dop.svg);
  // carved sunburst in the arch
  const rays = [];
  for (let i = 0; i <= 18; i++) {
    const a = Math.PI + (i / 18) * Math.PI;
    rays.push(lineD([polar([cx, dSp + 14], 30, a), polar([cx, dSp + 14], 150, a)]));
  }
  doc.add(doc.clipped(dop.d, L(rays.join(''), C.woodDark, 1.4) + rosette(cx, dSp + 14, 26, { petals: 12, fillC: '#F0A554', stroke: C.woodDeep, center: C.red })));
  doc.add(L(lineD(archPts.map(([x, y]) => [cx + (x - cx) * 0.93, dSp + (y - dSp) * 0.9])), C.woodDark, 1.4));
  // panels
  const rows = 5, pTop = dSp + 18, pBot = dy1 - 10, rh = (pBot - pTop) / rows;
  for (const [lx0, lx1] of [[dx0 + 10, cx - 8], [cx + 8, dx1 - 10]]) {
    for (let k = 0; k < rows; k++) {
      const y = pTop + k * rh + 4;
      const pr = roundRect(lx0, y, lx1 - lx0, rh - 8, 6);
      doc.add(shape(pr, { fill: '#F3CFA0', stroke: C.woodDeep, sw: 1.3, amp: 0.25 }).svg);
      doc.add(L(lineD(roundRect(lx0 + 6, y + 6, lx1 - lx0 - 12, rh - 20, 4), true), C.woodDark, 0.8));
      doc.add(rosette((lx0 + lx1) / 2, y + (rh - 8) / 2, 15, { petals: 8, fillC: k % 2 ? '#F0A554' : '#EE8F54', stroke: C.woodDeep, center: C.red }));
      for (const [ex, ey] of [[lx0 + 9, y + 9], [lx1 - 9, y + 9], [lx0 + 9, y + rh - 17], [lx1 - 9, y + rh - 17]]) doc.add(P(dotD(ex, ey, 1.8), C.woodDark));
    }
    for (let k = 0; k <= rows; k++) {
      const y = pTop + k * rh;
      for (let x = lx0 + 6; x <= lx1 - 4; x += 16) doc.add(stud(x, y, 2.6, brass));
    }
  }
  doc.add(L(`M${cx} ${dTop + 4}V${dy1}`, C.woodDeep, 2.6));
  for (let y = pTop; y < dy1; y += 22) doc.add(stud(cx - 4, y, 2.3, brass), stud(cx + 4, y + 11, 2.3, brass));
  for (const hx of [cx - 18, cx + 18]) {
    doc.add(rosette(hx, 822, 7, { petals: 8, fillC: '#E2B75C', stroke: '#7C5418', center: C.goldDeep, inner: false }));
    doc.add(L(`M${hx - 11} 836a11 11 0 1 0 22 0a11 11 0 1 0 -22 0`, brass, 3.6), L(`M${hx - 11} 836a11 11 0 1 0 22 0a11 11 0 1 0 -22 0`, '#6E4A16', 0.8));
  }
  doc.add(P(dop.d, 'url(#drDoorShade)'));

  /* ---- steps, petal carpet, plinth ---- */
  const stepA = [[296, dy1], [604, dy1], [604, dy1 + 12], [296, dy1 + 12]];
  doc.add(P(lineD(stepA, true), '#FBDADD'), P(lineD(rect(296, dy1 + 12, 308, 18), true), '#E68E9E'), L(`M296 ${dy1 + 21}H604`, C.white, 1.6));
  doc.add(P(lineD(rect(X0, wy1, X1 - X0, Y1 - wy1), true), '#F7C9CE'));
  doc.add(L(lineD([[X0, wy1], [X1, wy1]]), C.roseDeep, 1.4));
  for (let x = X0 + 8; x < X1; x += 16) doc.add(L(lineD([[x, wy1 + 4], [x, wy1 + 18]]), C.white, 4));
  const carpet = [[dx0 + 8, dy1 + 30], [dx1 - 8, dy1 + 30], [dx1 + 70, Y1 - 44], [dx0 - 70, Y1 - 44]];
  doc.add(shape(carpet, { fill: '#C92A3C', stroke: C.crimson, sw: 1, amp: 1 }).svg);
  const petals = [];
  for (let i = 0; i < 900; i++) {
    const t = r(), u = r();
    const y = dy1 + 34 + t * (Y1 - 80 - dy1);
    const half = 108 + t * 70;
    const x = cx + (u * 2 - 1) * half;
    petals.push(`<ellipse cx="${F(x)}" cy="${F(y)}" rx="${F(3.6 + r() * 1.6)}" ry="${F(2.2 + r())}" transform="rotate(${F(r() * 180)} ${F(x)} ${F(y)})" fill="${r.pick([C.red, C.crimson, '#E0405A', '#B81F33', '#F05A6E'])}"/>`);
  }
  doc.add(doc.clipped(smoothD(carpet, true), petals.join('')));
  for (let i = 0; i <= 12; i++) {
    const a = lerp(carpet[0], carpet[3], i / 12), b = lerp(carpet[1], carpet[2], i / 12);
    doc.add(marigold(a[0], a[1], 8, { rand: r }), marigold(b[0], b[1], 8, { rand: r }));
  }
  for (let i = 1; i < 16; i++) { const p = lerp(carpet[3], carpet[2], i / 16); doc.add(marigold(p[0], p[1], 8, { rand: r, color: C.marigoldLight, light: '#FFE08A', dark: C.marigold })); }
  // plinth swags left and right of the carpet
  for (const [a, b] of [[X0 + 10, dx0 - 90], [dx1 + 90, X1 - 10]]) {
    const n = 2;
    for (let i = 0; i < n; i++) doc.add(garland([a + ((b - a) * i) / n, wy1 + 44], [a + ((b - a) * (i + 1)) / n, wy1 + 44], 18, { r: 6.2, pattern: 'ooy', rand: r }));
    for (let i = 0; i < n; i++) doc.add(garland([a + ((b - a) * i) / n, wy1 + 96], [a + ((b - a) * (i + 1)) / n, wy1 + 96], 16, { r: 5.6, pattern: 'rw', rand: r }));
  }
  doc.add(L(lineD(rect(X0, Y0, X1 - X0, Y1 - Y0), true), C.roseDeep, 1.6));
  return String(doc);
}
