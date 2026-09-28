/*
 * The walk-through. Every event is a scene made of depth layers placed along the z axis:
 *   a wide painted background far back, the couple (or the painting) in the middle, and drifting
 *   petals and dust all the way through. Scrolling moves the camera forward: you push into one
 *   scene, pass through its mist and come out in the next. Scroll snaps to one scene at a time.
 */
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const IMG = 'assets/img/';
const SPACING = 40;          // distance between scenes along z
const CAM_BACK = 6;          // camera rest position in front of a scene's origin
const FG_Z = -4, BG_Z = -12; // layer depths relative to the scene origin
const FOV = 40;

// Scroll stops (in "t" units): 0 = hands apart, 0.6 = hands together, then one per event.
const HERO_MEET = 0.6;
const EVENTS = ['haldi', 'sangeet', 'phere', 'reception', 'jabalpur'];
const STOPS = [0, HERO_MEET, ...EVENTS.map((_, i) => HERO_MEET + 1 + i)];
const T_MAX = STOPS[STOPS.length - 1];
const SCROLL_PER_T = 1.15;   // viewport heights of scroll per unit of t

const html = document.documentElement;
const canvas = document.querySelector('.world');
const loader = document.querySelector('.loader');

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
if (matchMedia('(prefers-reduced-motion: reduce)').matches || !webglOK()) {
  html.classList.add('fallback');
  loader.classList.add('done');
} else {
  start();
}

function start() {
  html.classList.add('three');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const FOG = new THREE.Color('#1b0c08');
  renderer.setClearColor(FOG);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(FOG, 16, 46);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);

  const manager = new THREE.LoadingManager();
  const loaderT = new THREE.TextureLoader(manager);
  const tex = (name) => {
    const t = loaderT.load(IMG + name);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  const plane = (texture, { depthWrite = false } = {}) => new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite, fog: true }),
  );

  /* ---------- scenes ---------- */
  const scenes = [];
  // hero: river painting + two hands that meet
  {
    const g = new THREE.Group();
    const bg = plane(tex('hands-bg-wide.webp'), { depthWrite: true });
    const left = plane(tex('hand-left.webp'));
    const right = plane(tex('hand-right.webp'));
    bg.position.z = BG_Z; left.position.z = FG_Z + 2; right.position.z = FG_Z + 2.05;
    g.add(bg, left, right);
    scene.add(g);
    scenes.push({ g, z: 0, bg, bgAspect: 2400 / 1500, hands: { left, right } });
  }
  EVENTS.forEach((name, i) => {
    const g = new THREE.Group();
    const z = -SPACING * (i + 1);
    const bg = plane(tex(`${name}-bg.webp`), { depthWrite: true });
    const fgTex = tex(`${name}-fg.webp`);
    const fg = plane(fgTex);
    bg.position.z = BG_Z; fg.position.z = FG_Z;
    g.position.z = z;
    g.add(bg, fg);
    scene.add(g);
    scenes.push({ g, z, bg, bgAspect: 2400 / 1500, fg, fgTex });
  });

  /* ---------- petals & dust: a long cloud the camera travels through ---------- */
  const N = 2200;
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  const palette = [new THREE.Color('#ffd27a'), new THREE.Color('#ffb070'), new THREE.Color('#f4879c'), new THREE.Color('#fff1d6')];
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 34;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 20;
    pos[i * 3 + 2] = 12 - Math.random() * (SPACING * (EVENTS.length + 1) + 20);
    const c = palette[(Math.random() * palette.length) | 0];
    col.set([c.r, c.g, c.b], i * 3);
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const dot = document.createElement('canvas'); dot.width = dot.height = 64;
  const dc = dot.getContext('2d');
  const grad = dc.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(0.35, 'rgba(255,255,255,.55)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
  dc.fillStyle = grad; dc.fillRect(0, 0, 64, 64);
  const dust = new THREE.Points(pg, new THREE.PointsMaterial({
    size: 0.16, map: new THREE.CanvasTexture(dot), vertexColors: true, transparent: true, opacity: 0.8,
    depthWrite: false, blending: THREE.AdditiveBlending, fog: true,
  }));
  scene.add(dust);

  /* ---------- layout: backgrounds cover the screen, subjects always fit whole ---------- */
  const view = (d) => { const h = 2 * d * Math.tan((FOV * Math.PI) / 360); return { w: h * camera.aspect, h }; };
  function layout() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const portrait = w < h;
    for (const s of scenes) {
      const vb = view(CAM_BACK - BG_Z);
      const bh = Math.max(vb.h, vb.w / s.bgAspect) * 1.18;   // a little extra for mouse sway
      s.bg.scale.set(bh * s.bgAspect, bh, 1);
      if (s.fg && s.fgTex.image) {
        const vf = view(CAM_BACK - FG_Z);
        const a = s.fgTex.image.width / s.fgTex.image.height;
        const boxW = vf.w * (portrait ? 0.94 : 0.9), boxH = vf.h * (portrait ? 0.6 : 0.66);
        const fh = Math.min(boxH, boxW / a);
        s.fg.scale.set(fh * a, fh, 1);
        s.fg.position.y = -vf.h * (portrait ? 0.14 : 0.12);
      }
      if (s.hands) layoutHands(s.hands);
    }
  }
  // Hand geometry in the original painting's pixels (card is 578 wide; images are 2x).
  const HAND = {
    left: { x: -700, y: 296, w: 941, h: 176 },
    right: { x: 256, y: 294, w: 1022, h: 93 },
    meet: { x: 289, y: 340 },
  };
  function layoutHands(hands) {
    const v = view(CAM_BACK - (FG_Z + 2));
    const compW = v.w < v.h ? v.w * 1.55 : Math.min(v.w * 0.98, v.h * 0.95);   // bigger on phones
    const u = compW / 578;
    const yOff = -v.h * 0.02;
    for (const k of ['left', 'right']) {
      const r = HAND[k], m = hands[k];
      m.scale.set(r.w * u, r.h * u, 1);
      m.userData.base = { x: (r.x + r.w / 2 - HAND.meet.x) * u, y: -(r.y + r.h / 2 - HAND.meet.y) * u + yOff, u };
    }
  }
  manager.onLoad = () => {
    layout();
    loader.classList.add('done');
    gsap.from(camera.position, { z: CAM_BACK + 6, duration: 2.6, ease: 'power3.out' });
    gsap.from('.hero-copy .top > *', { y: 18, opacity: 0, duration: 1.4, stagger: 0.15, ease: 'power3.out', delay: 0.5 });
  };
  addEventListener('resize', layout);

  /* ---------- scroll ---------- */
  const spacer = document.querySelector('.spacer');
  spacer.style.height = `${(T_MAX * SCROLL_PER_T + 1) * 100}vh`;
  const tOfScroll = () => Math.min(T_MAX, scrollY / (innerHeight * SCROLL_PER_T));
  ScrollTrigger.create({
    trigger: spacer, start: 0, end: 'max',
    snap: { snapTo: STOPS.map((s) => s / T_MAX), duration: { min: 0.5, max: 1.2 }, delay: 0.08, ease: 'power2.inOut' },
  });

  const ease = (x) => x * x * (3 - 2 * x);
  const camZAt = (t) => {
    if (t <= HERO_MEET) return CAM_BACK - t * 1.2;
    const k = Math.min(EVENTS.length - 1, Math.floor(t - HERO_MEET));
    const f = ease(Math.min(1, t - HERO_MEET - k));
    const from = k === 0 ? CAM_BACK - HERO_MEET * 1.2 : scenes[k].z + CAM_BACK;
    return from + (scenes[k + 1].z + CAM_BACK - from) * f;
  };

  /* ---------- text chapters ---------- */
  const chapters = [...document.querySelectorAll('.chapter')].map((el) => ({ el, at: +el.dataset.at, on: false }));
  const heroTop = document.querySelector('.hero-copy .top'), heroBottom = document.querySelector('.hero-copy .bottom');
  const dots = [...document.querySelectorAll('.dots a')];
  const cue = document.querySelector('.scroll-cue');
  const dotStops = [0, ...STOPS.slice(2)];   // one dot for the save-the-date, one per event
  dots.forEach((d, i) => d.addEventListener('click', (e) => {
    e.preventDefault();
    scrollTo({ top: dotStops[i] * innerHeight * SCROLL_PER_T, behavior: 'smooth' });
  }));

  /* ---------- pointer sway ---------- */
  const mouse = { x: 0, y: 0 }, sway = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; });

  let t = tOfScroll();
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const time = clock.getElapsedTime();
    t += (tOfScroll() - t) * 0.09;
    sway.x += (mouse.x - sway.x) * 0.04; sway.y += (mouse.y - sway.y) * 0.04;
    if (!gsap.isTweening(camera.position)) camera.position.z = camZAt(t);
    camera.position.x = sway.x * 0.9 + Math.sin(time * 0.3) * 0.08;
    camera.position.y = -sway.y * 0.5 + Math.cos(time * 0.25) * 0.06;
    camera.lookAt(camera.position.x * 0.6, camera.position.y * 0.6, camera.position.z - 20);

    // layers fade as the camera reaches them, so you pass "through" into the mist
    for (const s of scenes) {
      const zc = camera.position.z - s.z;
      const fgFade = Math.min(1, Math.max(0, (zc - FG_Z - 1.2) / 4));
      const bgFade = Math.min(1, Math.max(0, (zc - BG_Z - 2) / 7));
      s.bg.material.opacity = bgFade; s.bg.visible = bgFade > 0.001;
      if (s.fg) { s.fg.material.opacity = fgFade; s.fg.visible = fgFade > 0.001; }
      if (s.hands) {
        const m = Math.min(1, t / HERO_MEET), e = ease(m);
        for (const [k, dx0, dx1, dy0, r0] of [['left', -150, 22, 12, -0.05], ['right', 170, 0, -8, 0.035]]) {
          const h = s.hands[k], b = h.userData.base;
          if (!b) continue;
          const apart = camera.aspect < 1 ? 0.45 : 1;   // on phones they start closer, so both stay in view
          h.position.x = b.x + (dx0 * apart + (dx1 - dx0 * apart) * e) * b.u;
          h.position.y = b.y - dy0 * (1 - e) * b.u;
          h.rotation.z = r0 * (1 - e);
          h.material.opacity = fgFade; h.visible = fgFade > 0.001;
        }
      }
    }
    dust.position.y = Math.sin(time * 0.15) * 0.4;
    dust.rotation.z = time * 0.01;

    // chapters
    cue.style.opacity = String(Math.max(0, 1 - t * 8));
    heroTop.style.opacity = String(Math.max(0, 1 - Math.max(0, t - HERO_MEET) * 3));
    heroBottom.style.opacity = String(Math.min(1, Math.max(0, (t - HERO_MEET * 0.55) / (HERO_MEET * 0.45))) * Math.max(0, 1 - Math.max(0, t - HERO_MEET) * 3));
    for (const c of chapters) {
      const on = Math.abs(t - c.at) < 0.28;
      if (on !== c.on) { c.on = on; c.el.classList.toggle('on', on); if (on) scramble(c.el); }
    }
    const nearest = STOPS.reduce((b, s, i) => (Math.abs(s - t) < Math.abs(STOPS[b] - t) ? i : b), 0);
    dots.forEach((d, i) => d.classList.toggle('on', i === Math.max(0, nearest - 1)));

    renderer.render(scene, camera);
  });
}

/* Titles arrive by scrambling through letters, then settle. */
function scramble(root) {
  const els = root.querySelectorAll('[data-scramble]');
  const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  els.forEach((el) => {
    const final = el.dataset.text || (el.dataset.text = el.textContent);
    let frame = 0;
    const total = 26;
    cancelAnimationFrame(el._raf);
    const step = () => {
      frame++;
      el.textContent = [...final].map((ch, i) => {
        if (ch === ' ') return ' ';
        const settle = (i / final.length) * total * 0.7 + 6;
        return frame >= settle ? ch : glyphs[(Math.random() * glyphs.length) | 0];
      }).join('');
      if (frame < total + 6) el._raf = requestAnimationFrame(step);
      else el.textContent = final;
    };
    step();
  });
}
