/*
 * Hand-built SVG illustrations in a Gond + Pichwai idiom.
 * Gond: bold ink outlines filled with dash, dot and fish-scale patterns.
 * Pichwai: saffron grounds, lotus ponds, mango trees, adorned cows, peacocks.
 *
 * Any element with data-art="name" gets that illustration; add data-flip to mirror it.
 */
(() => {
  const INK = '#1a1410';
  const C = {
    turmeric: '#F2B31B', saffron: '#D9571C', kumkum: '#B8262B', lotus: '#EE8FA6',
    lotusDeep: '#D2587A', leaf: '#2E6B3A', leafDark: '#1C4428', leafLight: '#7FB24A',
    indigo: '#172241', indigo2: '#2A3B6B', peacock: '#1F5AA6', ivory: '#F7EDD8',
    gold: '#E7B64A', brown: '#6B3B1F', orange: '#EF7B2A', sky: '#8FB8D8',
  };

  // Deterministic randomness so the art is identical on every load.
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const f = (n) => Math.round(n * 10) / 10;

  /* ---------- shared patterns ---------- */
  const dash = (id, c) =>
    `<pattern id="${id}" width="7" height="14" patternUnits="userSpaceOnUse"><path d="M1.75 1.5v4M5.25 8.5v4" stroke="${c}" stroke-width="1.4" stroke-linecap="round"/></pattern>`;
  const dots = (id, c, r = 1.7) =>
    `<pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="${r}" fill="${c}"/><circle cx="9" cy="9" r="${r}" fill="${c}"/></pattern>`;
  const scale = (id, c, dot) =>
    `<pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M0 8A8 8 0 0 1 16 8M3 8A5 5 0 0 1 13 8M-8 16A8 8 0 0 1 8 16M8 16A8 8 0 0 1 24 16M-5 16A5 5 0 0 1 5 16M11 16A5 5 0 0 1 21 16" fill="none" stroke="${c}" stroke-width="1.2"/>${dot ? `<circle cx="8" cy="5.5" r="1.4" fill="${dot}"/><circle cx="0" cy="13.5" r="1.4" fill="${dot}"/><circle cx="16" cy="13.5" r="1.4" fill="${dot}"/>` : ''}</pattern>`;
  const stripe = (id, c, w = 2.2) =>
    `<pattern id="${id}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 4.5h9" stroke="${c}" stroke-width="${w}"/></pattern>`;

  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
    ${dash('dash-ink', INK)}${dash('dash-cream', C.ivory)}${dash('dash-gold', C.gold)}
    ${dots('dots-gold', C.gold)}${dots('dots-cream', C.ivory)}${dots('dots-ink', INK, 1.3)}${dots('dots-kumkum', C.kumkum, 1.5)}
    ${scale('scale-ink', INK, C.gold)}${scale('scale-cream', C.ivory, C.gold)}${scale('scale-kumkum', C.kumkum, C.turmeric)}
    ${stripe('stripe-ink', INK)}${stripe('stripe-cream', C.ivory, 1.6)}
    <pattern id="feather" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)">
      <path d="M11 20V13" stroke="${C.gold}" stroke-width="1"/>
      <ellipse cx="11" cy="9" rx="5" ry="6.5" fill="${C.peacock}" stroke="${INK}" stroke-width=".8"/>
      <ellipse cx="11" cy="9.5" rx="2.8" ry="3.6" fill="${C.gold}"/><circle cx="11" cy="10" r="1.4" fill="${INK}"/>
    </pattern>
    <pattern id="leafy" width="18" height="18" patternUnits="userSpaceOnUse">
      <path d="M3 9c3-5 8-6 11-6-1 4-5 8-11 6zM6 16c2-3 6-4 8-4-1 3-4 5-8 4z" fill="${C.leaf}" stroke="${INK}" stroke-width=".6"/>
      <path d="M3 9l11-6M6 16l8-4" stroke="${C.leafLight}" stroke-width=".6"/>
    </pattern>
    <pattern id="cow-flower" width="34" height="30" patternUnits="userSpaceOnUse">
      <g fill="${C.orange}"><circle cx="8" cy="6" r="2"/><circle cx="12" cy="9" r="2"/><circle cx="4" cy="9" r="2"/><circle cx="6" cy="13" r="2"/><circle cx="10" cy="13" r="2"/></g><circle cx="8" cy="10" r="1.3" fill="${C.kumkum}"/>
      <path d="M8 16l-2 5M8 16l3 4" stroke="${C.leaf}" stroke-width="1.2"/>
      <circle cx="26" cy="24" r="1.6" fill="${C.kumkum}"/>
    </pattern>
    <pattern id="buti" width="96" height="96" patternUnits="userSpaceOnUse">
      <g id="buti-motif" fill="none" stroke="${C.gold}" stroke-width="1.4" opacity=".55">
        <path d="M24 12c9 4 10 16 1 20-6 3-10 9-9 16-7-8-8-22 1-30 2-2 4-4 7-6z" fill="${C.gold}" fill-opacity=".18"/>
        <path d="M21 22c3 2 3 6 0 8" /><circle cx="21" cy="18" r="1.6" fill="${C.gold}"/>
      </g>
      <use href="#buti-motif" x="48" y="48"/>
      <g fill="${C.gold}" opacity=".45"><circle cx="72" cy="20" r="2"/><circle cx="72" cy="13" r="1.4"/><circle cx="78" cy="20" r="1.4"/><circle cx="72" cy="27" r="1.4"/><circle cx="66" cy="20" r="1.4"/>
      <circle cx="24" cy="70" r="2"/><circle cx="24" cy="63" r="1.4"/><circle cx="30" cy="70" r="1.4"/><circle cx="24" cy="77" r="1.4"/><circle cx="18" cy="70" r="1.4"/></g>
    </pattern>
    <pattern id="zig" width="28" height="30" patternUnits="userSpaceOnUse">
      <rect width="28" height="30" fill="${C.ivory}"/>
      <path d="M0 26L14 4 28 26z" fill="${C.kumkum}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M8 22L14 12 20 22z" fill="${C.turmeric}"/>
      <circle cx="0" cy="8" r="2" fill="${INK}"/><circle cx="28" cy="8" r="2" fill="${INK}"/>
      <path d="M0 1.5h28M0 28.5h28" stroke="${INK}" stroke-width="3"/>
    </pattern>
  </defs></svg>`;

  // Layered Gond fill: flat colour, then the pattern texture, then a bold ink outline.
  const shape = (d, fill, pat, sw = 3) =>
    `<path d="${d}" fill="${fill}"/>${pat ? `<path d="${d}" fill="url(#${pat})"/>` : ''}<path d="${d}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const line = (d, c = INK, w = 3, extra = '') =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

  /* ---------- motifs ---------- */

  function sun({ moon = false } = {}) {
    const face = moon ? C.ivory : C.turmeric;
    const petalA = moon ? C.sky : C.orange;
    const petalB = moon ? C.ivory : C.kumkum;
    let rays = '';
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const r1 = 112, r2 = i % 2 ? 160 : 192;
      rays += `M${f(Math.cos(a) * r1)} ${f(Math.sin(a) * r1)}L${f(Math.cos(a) * r2)} ${f(Math.sin(a) * r2)}`;
    }
    let petals = '';
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2;
      petals += `<circle cx="${f(Math.cos(a) * 94)}" cy="${f(Math.sin(a) * 94)}" r="13" fill="${i % 2 ? petalA : petalB}" stroke="${INK}" stroke-width="2"/>`;
    }
    const eye = (s) => `<path d="M${-42 * s} -6C${-32 * s} -18 ${-16 * s} -18 ${-8 * s} -6C${-16 * s} 0 ${-32 * s} 0 ${-42 * s} -6Z" fill="#fff" stroke="${INK}" stroke-width="2.4"/><circle cx="${-24 * s}" cy="-7" r="5" fill="${INK}"/>${line(`M${-46 * s} -20C${-34 * s} -30 ${-16 * s} -28 ${-6 * s} -20`, INK, 3)}`;
    return {
      vb: '-200 -200 400 400',
      body: `${line(rays, INK, 3)}
        ${[...Array(12)].map((_, i) => { const a = (i / 12) * Math.PI * 2 + 0.13; return `<circle cx="${f(Math.cos(a) * 200)}" cy="${f(Math.sin(a) * 200)}" r="5" fill="${moon ? C.ivory : C.kumkum}"/>`; }).join('')}
        ${petals}
        <circle r="84" fill="${moon ? C.indigo2 : C.gold}" stroke="${INK}" stroke-width="3"/><circle r="84" fill="url(#${moon ? 'dots-cream' : 'dots-kumkum'})"/>
        <circle r="70" fill="${face}" stroke="${INK}" stroke-width="3"/>
        ${eye(1)}${eye(-1)}
        ${line('M-2 -14C-4 2 -8 10 -2 16C2 18 6 16 8 14', INK, 2.4)}
        <path d="M-16 32C-8 26 8 26 16 32C8 40-8 40-16 32Z" fill="${C.kumkum}" stroke="${INK}" stroke-width="2"/>
        <circle cy="-34" r="4.5" fill="${C.kumkum}"/>`,
    };
  }

  function fish({ body = C.kumkum, head = C.turmeric, pat = 'scale-ink' } = {}) {
    const bodyD = 'M34 55C70 8 140 6 182 44C188 50 188 60 182 66C140 104 70 102 34 55Z';
    return {
      vb: '-4 -6 196 116',
      body: `${shape('M84 22C90 2 118-2 130 16Z', C.leaf, 'stripe-cream', 2.4)}
        ${shape('M98 90C104 106 120 106 126 92Z', C.leaf, 'stripe-cream', 2.4)}
        ${shape('M40 55C28 40 14 26 2 20C10 40 10 70 2 90C14 84 28 70 40 55Z', head, 'stripe-ink', 2.6)}
        ${shape(bodyD, body, pat)}
        ${shape('M150 20C168 28 180 38 184 46C189 52 189 58 184 64C180 72 168 82 150 90C160 70 160 40 150 20Z', head, 'dash-ink', 2.6)}
        ${line('M44 55C80 49 120 49 150 55', INK, 2.4)}${line('M44 55C80 49 120 49 150 55', C.ivory, 1, 'stroke-dasharray="1 6"')}
        <circle cx="166" cy="48" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="167" cy="48" r="3.5" fill="${INK}"/>`,
    };
  }

  function peacockBody(x = 0, y = 0, s = 1) {
    return `<g transform="translate(${x} ${y}) scale(${s})">
      ${shape('M112 120C80 118 30 140 6 212C20 214 40 206 60 196C90 180 116 156 128 138Z', C.leaf, 'feather')}
      ${line('M110 128C80 140 44 170 24 204M118 134C96 152 72 176 52 198', C.gold, 1.6)}
      ${line('M132 142L128 178M128 178l-8 4M128 178l6 5M144 140L146 178M146 178l-7 5M146 178l7 3', INK, 3)}
      ${shape('M104 124C102 96 128 80 152 88C170 94 172 124 152 138C136 148 108 144 104 124Z', C.peacock, 'scale-cream')}
      ${shape('M114 116C124 100 146 98 156 112C146 126 126 130 114 116Z', C.leaf, 'dots-gold', 2.4)}
      ${shape('M146 96C150 72 156 52 166 40C172 34 182 36 182 44C176 56 170 76 166 104Z', C.peacock, 'dash-cream', 2.6)}
      ${line('M172 28L162 10M175 27L174 7M178 28L186 10', INK, 2)}
      <g fill="${C.gold}" stroke="${INK}" stroke-width="1.4"><circle cx="162" cy="9" r="3.4"/><circle cx="174" cy="6" r="3.4"/><circle cx="186" cy="9" r="3.4"/></g>
      <circle cx="175" cy="38" r="10" fill="${C.peacock}" stroke="${INK}" stroke-width="2.6"/>
      <path d="M184 35L198 40L184 45Z" fill="${C.gold}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="178" cy="36" r="3" fill="#fff"/><circle cx="178.6" cy="36" r="1.5" fill="${INK}"/>
    </g>`;
  }
  const peacock = () => ({ vb: '0 0 204 222', body: peacockBody() });

  function lotusFlower(x, y, s = 1, tone = 0) {
    const a = tone ? C.lotusDeep : C.lotus;
    const b = tone ? C.lotus : '#F6B9C8';
    const petal = 'M0 0C-16-22-16-52 0-76C16-52 16-22 0 0Z';
    const vein = 'M0-6V-62';
    const p = (rot, fill) => `<g transform="rotate(${rot})">${shape(petal, fill, null, 2.4)}${line(vein, INK, 1.2, 'opacity=".5"')}</g>`;
    return `<g transform="translate(${x} ${y}) scale(${s})">
      ${p(-64, a)}${p(64, a)}${p(-34, b)}${p(34, b)}${p(0, a)}
      <path d="M-22 2C-10 10 10 10 22 2C14 12-14 12-22 2Z" fill="${C.gold}" stroke="${INK}" stroke-width="2"/>
    </g>`;
  }
  const lotus = () => ({ vb: '-80 -84 160 100', body: lotusFlower(0, 0) });

  function pad(x, y, s = 1) {
    return `<g transform="translate(${x} ${y}) scale(${s})">${shape('M0 0L-6-26C-40-24-56-8-54 6C-50 22-20 30 0 30C24 30 54 22 56 6C58-10 36-26 6-26Z', C.leaf, 'dots-cream', 2.4)}${line('M0 0L-40 4M0 0L-24 22M0 0L10 26M0 0L40 14M0 0L42-8', C.leafLight, 1.4)}</g>`;
  }

  // Scalloped outline around an ellipse — the cloud-like canopy of Pichwai trees.
  function scallop(cx, cy, rx, ry, n, bulge = 1.22) {
    let d = '';
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (i === 0) { d += `M${f(x)} ${f(y)}`; continue; }
      const m = ((i - 0.5) / n) * Math.PI * 2;
      d += `Q${f(cx + Math.cos(m) * rx * bulge)} ${f(cy + Math.sin(m) * ry * bulge)} ${f(x)} ${f(y)}`;
    }
    return d + 'Z';
  }

  function mangoTree({ bird = true } = {}) {
    seed = 23;
    let fruit = '', flowers = '';
    for (let i = 0; i < 16; i++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 0.82;
      const x = 200 + Math.cos(a) * 160 * r, y = 196 + Math.sin(a) * 140 * r;
      fruit += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rnd() * 50 - 25)})">${line('M0-12V-20', C.brown, 2)}<ellipse rx="10" ry="14" fill="${i % 3 ? C.turmeric : C.orange}" stroke="${INK}" stroke-width="1.8"/><ellipse cx="-3" cy="-4" rx="3" ry="5" fill="#fff" opacity=".35"/></g>`;
    }
    for (let i = 0; i < 18; i++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 0.9;
      const x = f(200 + Math.cos(a) * 166 * r), y = f(196 + Math.sin(a) * 148 * r);
      flowers += `<g transform="translate(${x} ${y})" fill="${C.ivory}" stroke="${INK}" stroke-width=".8"><circle cy="-5" r="3.2"/><circle cx="5" cy="-1" r="3.2"/><circle cx="3" cy="5" r="3.2"/><circle cx="-3" cy="5" r="3.2"/><circle cx="-5" cy="-1" r="3.2"/><circle r="2.2" fill="${C.kumkum}"/></g>`;
    }
    const canopy = scallop(200, 196, 178, 158, 22);
    return {
      vb: '0 -40 400 560',
      body: `${shape('M178 520C188 440 190 380 186 290L214 290C210 380 212 440 224 520Z', C.brown, 'dash-cream')}
        ${line('M198 330C170 300 150 290 120 286M202 320C230 296 250 290 280 288', C.brown, 10)}
        ${shape(canopy, C.leafDark, 'leafy')}
        ${shape(scallop(200, 196, 120, 104, 16, 1.18), 'transparent', null, 1.6).replace(/stroke="#1a1410"/, `stroke="${C.leafLight}" stroke-dasharray="2 6"`)}
        ${fruit}${flowers}
        ${bird ? peacockBody(170, -44, 0.9) : ''}`,
    };
  }

  function cow() {
    const leg = (x, dark) => `${shape(`M${x} 126L${x + 14} 126L${x + 14} 190L${x} 190Z`, dark ? '#E6D8BC' : C.ivory, null, 2.6)}<path d="M${x - 1} 188h16v8h-16z" fill="${INK}"/>${line(`M${x} 176h14`, C.gold, 4)}`;
    return {
      vb: '20 10 250 196',
      body: `${leg(64, 1)}${leg(172, 1)}${leg(86)}${leg(194)}
        ${line('M46 74C32 92 30 132 36 162', INK, 3)}<path d="M36 158C28 166 30 178 36 182C42 178 44 166 36 158Z" fill="${INK}"/>
        ${shape('M44 78C44 56 62 46 92 46L182 46C204 46 214 58 214 78L214 118C214 134 202 142 186 142L70 142C54 142 44 132 44 116Z', C.ivory, 'cow-flower')}
        ${shape('M176 52C178 32 198 28 208 52Z', C.ivory, null, 2.6)}
        ${shape('M82 44L172 44L168 116C168 120 165 122 160 122L94 122C89 122 86 120 86 116Z', C.kumkum, 'dots-gold', 2.6)}
        ${shape('M94 52L160 52L157 110L97 110Z', C.leaf, 'scale-cream', 2)}
        ${shape('M112 62L142 62L140 98L114 98Z', C.turmeric, 'dash-ink', 1.8)}
        ${[...Array(9)].map((_, i) => `<circle cx="${92 + i * 9}" cy="127" r="3.2" fill="${C.gold}" stroke="${INK}" stroke-width="1"/>`).join('')}
        ${shape('M222 56C210 48 198 52 194 60C204 66 216 64 222 56Z', C.ivory, null, 2.2)}<path d="M216 57C209 54 203 56 200 59C206 62 212 61 216 57Z" fill="${C.lotus}"/>
        ${shape('M200 60C212 44 236 42 246 58L258 100C260 112 250 118 242 112L218 92C208 86 202 76 200 66Z', C.ivory, null, 2.8)}
        ${line('M226 50C220 36 224 24 236 20M240 50C242 36 250 28 262 28', INK, 5)}${line('M233 21l6-2M258 28l6 1', C.gold, 5)}
        ${line('M224 54C232 48 244 50 250 58', C.gold, 5)}
        ${[0, 1, 2].map((i) => `${line(`M${230 + i * 8} ${53 - i} v10`, C.gold, 2)}<circle cx="${230 + i * 8}" cy="${66 - i}" r="2.6" fill="${C.kumkum}"/>`).join('')}
        <path d="M230 72C234 66 242 66 246 72C242 76 234 76 230 72Z" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="239" cy="71.5" r="2.8" fill="${INK}"/>
        <path d="M246 102C252 99 258 102 259 107C255 113 247 111 244 107Z" fill="${C.lotus}" stroke="${INK}" stroke-width="1.6"/>
        ${line('M200 70C206 98 222 110 238 112', C.orange, 8, 'stroke-dasharray="0 9"')}
        ${line('M198 78C200 106 214 122 232 124', C.gold, 7, 'stroke-dasharray="0 8"')}`,
    };
  }

  function bird({ body = C.peacock, wing = C.kumkum } = {}) {
    return {
      vb: '-2 0 104 66',
      body: `${line('M44 46l-2 12M54 46l1 12', INK, 2.4)}
        ${shape('M14 33C6 26 2 18 0 12C6 30 6 38 2 48C8 42 12 38 16 37Z', wing, 'stripe-ink', 2.2)}
        ${shape('M10 35C20 12 55 8 72 20C78 24 80 30 76 36C65 50 30 52 10 35Z', body, 'scale-cream', 2.6)}
        ${shape('M30 28C40 18 58 20 62 30C52 36 40 36 30 28Z', wing, 'dash-cream', 2.2)}
        <circle cx="78" cy="22" r="10" fill="${body}" stroke="${INK}" stroke-width="2.4"/>
        <path d="M87 19L99 23L87 27Z" fill="${C.gold}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="80" cy="20" r="3" fill="#fff"/><circle cx="80.8" cy="20" r="1.5" fill="${INK}"/>`,
    };
  }

  // Havan kund with the sacred fire, for the phere.
  function agni() {
    const sparks = [[70, 40], [132, 30], [58, 74], [146, 66], [100, 4], [118, 14]]
      .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 3 : 4}" fill="${C.gold}" stroke="${INK}" stroke-width="1.2"/>`).join('');
    return {
      vb: '20 0 160 200',
      body: `${sparks}
        ${shape('M100 14C108 40 136 54 138 92C140 116 122 130 100 130C78 130 60 116 62 92C64 66 84 58 88 34C94 48 98 44 100 14Z', C.kumkum, 'dash-gold')}
        ${shape('M100 50C106 66 124 78 124 100C124 116 114 126 100 126C86 126 76 116 76 100C76 84 90 76 92 60C96 68 98 64 100 50Z', C.orange, 'dots-kumkum', 2.4)}
        ${shape('M100 82C104 92 112 98 112 108C112 118 106 124 100 124C94 124 88 118 88 108C88 98 96 94 100 82Z', C.turmeric, null, 2.2)}
        ${shape('M36 140L164 140L148 190L52 190Z', C.kumkum, 'scale-kumkum')}
        ${shape('M36 140L164 140L148 190L52 190Z', 'transparent', 'dots-gold')}
        ${shape('M58 152L142 152L134 178L66 178Z', C.turmeric, 'dash-ink', 2.2)}
        ${shape('M26 124L174 124L174 140L26 140Z', C.ivory, 'stripe-ink', 2.6)}`,
    };
  }

  // Two birds on a branch, beak to beak, beneath a Gond heart.
  function lovebirds() {
    const a = bird(), b = bird({ body: C.leaf, wing: C.turmeric });
    return {
      vb: '0 16 240 104',
      body: `${line('M6 108Q120 96 234 108', C.brown, 8)}${line('M6 108Q120 96 234 108', C.gold, 2.4, 'stroke-dasharray="1 6"')}
        <g transform="translate(14 108) rotate(-150)">${shape('M0 0C-8-8-8-20 0-28C8-20 8-8 0 0Z', C.leafLight, 'dash-ink', 2)}</g>
        <g transform="translate(226 108) rotate(150)">${shape('M0 0C-8-8-8-20 0-28C8-20 8-8 0 0Z', C.leafLight, 'dash-ink', 2)}</g>
        <g transform="translate(18 44)">${a.body}</g>
        <g transform="translate(222 44) scale(-1 1)">${b.body}</g>
        ${shape('M120 34C112 24 98 28 100 40C102 50 120 58 120 58C120 58 138 50 140 40C142 28 128 24 120 34Z', C.turmeric, 'dots-kumkum', 2.4)}`,
    };
  }

  function treeOfLife() {
    const leaf = 'M0 0C-24-20-24-58 0-86C24-58 24-20 0 0Z';
    const tips = [
      [320, 150, 0], [250, 170, -28], [390, 170, 28], [190, 220, -52], [450, 220, 52],
      [150, 300, -76], [490, 300, 76], [270, 250, -14], [370, 250, 14], [220, 330, -60], [420, 330, 60],
    ];
    const fills = [[C.leaf, 'dash-cream'], [C.kumkum, 'dots-gold'], [C.turmeric, 'dash-ink'], [C.peacock, 'scale-cream'], [C.leafLight, 'dots-ink']];
    let branches = '', leaves = '';
    tips.forEach(([x, y, r], i) => {
      const [c, p] = fills[i % fills.length];
      branches += `M320 420Q${f((x + 320) / 2)} ${f(y + 150)} ${x} ${y + 8}`;
      leaves += `<g transform="translate(${x} ${y + 30}) rotate(${r})">${shape(leaf, c, p, 2.6)}${line('M0-4V-80', INK, 1.6)}</g>`;
    });
    const b = (x, y, s, o, flip) => { const bb = bird(o); return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><g transform="translate(-50 -58)">${bb.body}</g></g>`; };
    return {
      vb: '60 40 520 600',
      body: `${line(branches, C.brown, 14)}${line(branches, C.gold, 3, 'stroke-dasharray="1 7"')}
        ${shape('M292 630C302 540 306 470 300 410L340 410C334 470 338 540 348 630Z', C.brown, 'dash-cream')}
        ${shape('M240 632C270 612 300 606 320 606C340 606 370 612 400 632Z', C.leaf, 'dots-gold', 2.4)}
        ${leaves}
        ${b(214, 404, 0.9, {}, false)}${b(430, 404, 0.9, { body: C.kumkum, wing: C.turmeric }, true)}
        ${b(320, 110, 0.7, { body: C.leaf, wing: C.lotusDeep }, false)}`,
    };
  }

  // Seigaiha waves drawn row by row so each row's crests overlap the one behind.
  function sea({ w = 1600, h = 1000, r = 38, bg = C.indigo, stroke = C.indigo2 } = {}) {
    let out = `<rect width="${w}" height="${h}" fill="${bg}"/>`;
    for (let row = 0, y = r * 0.6; y <= h + r; row++, y += r * 0.55) {
      const off = row % 2 ? r : 0;
      let fill = '', st = '';
      for (let x = -r + off; x <= w + r; x += r * 2) {
        fill += `M${x - r} ${f(y)}A${r} ${r} 0 0 1 ${x + r} ${f(y)}Z`;
        for (const k of [0.96, 0.74, 0.52, 0.3]) {
          const rr = f(r * k);
          st += `M${f(x - rr)} ${f(y)}A${rr} ${rr} 0 0 1 ${f(x + rr)} ${f(y)}`;
        }
      }
      out += `<path d="${fill}" fill="${bg}"/><path d="${st}" fill="none" stroke="${stroke}" stroke-width="2"/>`;
    }
    return { vb: `0 0 ${w} ${h}`, body: out, par: 'xMidYMid slice' };
  }

  function meadow() {
    seed = 5;
    let flora = '';
    for (let i = 0; i < 26; i++) {
      const x = 30 + i * 60 + rnd() * 30, y = 150 + rnd() * 120, s = 0.32 + rnd() * 0.22;
      if (i % 3 === 0) flora += pad(f(x), f(y + 10), f(s * 1.1));
      else flora += `${line(`M${f(x)} ${f(y + 40)}q${f(rnd() * 16 - 8)} -20 0 -40`, C.leafDark, 3)}${lotusFlower(f(x), f(y), f(s), i % 2)}`;
    }
    return {
      vb: '0 0 1600 300',
      par: 'xMidYMax slice',
      body: `<path d="M0 120C200 60 380 110 560 90C760 66 900 130 1100 100C1300 70 1450 110 1600 90V300H0Z" fill="${C.leaf}" stroke="${INK}" stroke-width="3"/>
        <path d="M0 120C200 60 380 110 560 90C760 66 900 130 1100 100C1300 70 1450 110 1600 90V300H0Z" fill="url(#dash-gold)" opacity=".35"/>
        <path d="M0 190C260 150 460 200 800 170C1100 146 1360 200 1600 170V300H0Z" fill="${C.leafDark}"/>
        ${flora}`,
    };
  }

  const band = () => ({ vb: '0 0 1600 30', par: 'none', body: `<rect width="1600" height="30" fill="url(#zig)"/>` });

  const ART = {
    sun, moon: () => sun({ moon: true }), fish,
    fish2: () => fish({ body: C.peacock, head: C.lotus, pat: 'scale-cream' }),
    fish3: () => fish({ body: C.leaf, head: C.turmeric, pat: 'dash-cream' }),
    peacock, lotus, mangoTree, mangoTreeBare: () => mangoTree({ bird: false }),
    cow, bird, bird2: () => bird({ body: C.kumkum, wing: C.turmeric }), agni, lovebirds,
    treeOfLife, sea, meadow, band,
  };

  document.body.insertAdjacentHTML('afterbegin', DEFS);
  document.querySelectorAll('[data-art]').forEach((el) => {
    const make = ART[el.dataset.art];
    if (!make) return;
    const { vb, body, par } = make();
    const flip = el.hasAttribute('data-flip') ? ' style="transform:scaleX(-1)"' : '';
    el.innerHTML = `<svg viewBox="${vb}" preserveAspectRatio="${par || 'xMidYMid meet'}" aria-hidden="true" focusable="false"${flip}>${body}</svg>`;
  });
})();
