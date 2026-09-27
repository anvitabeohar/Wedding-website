/*
 * Scroll choreography. Each .scene is a tall section whose .stage sticks to the viewport;
 * a scrubbed GSAP timeline plays across the scroll range until the next scene slides over it.
 */
(() => {
  const html = document.documentElement;
  const loader = document.querySelector('.loader');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = () => innerWidth <= 900;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const decode = (img) => (img.decode ? img.decode().catch(() => {}) : Promise.resolve());

  setupCalendar();

  if (reduced || !window.gsap || !window.ScrollTrigger) {
    html.classList.add('static');
    Promise.race([document.fonts.ready, wait(1500)]).then(() => loader.classList.add('done'));
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // Wrap each word in a mask so lines can rise into view.
  document.querySelectorAll('.split').forEach((el) => {
    const parts = [];
    el.childNodes.forEach((n) => {
      if (n.nodeType === 3) n.textContent.split(/(\s+)/).forEach((t) => parts.push(/^\s+$/.test(t) || !t ? t : `<span class="w"><span class="wi">${t}</span></span>`));
      else parts.push(`<span class="w"><span class="wi">${n.outerHTML}</span></span>`);
    });
    el.innerHTML = parts.join('');
  });
  ScrollTrigger.config({ ignoreMobileResize: true });

  /* ---------- smooth scroll ---------- */
  const lenis = window.Lenis ? new Lenis({ lerp: 0.09, smoothWheel: true }) : null;
  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  document.querySelector('.bar-mark').addEventListener('click', (e) => {
    e.preventDefault();
    lenis ? lenis.scrollTo(0, { duration: 2.2 }) : scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- loader: wait for fonts and the gatefold art ---------- */
  const firstArt = [...document.querySelectorAll('.gate img')];
  Promise.race([Promise.all([document.fonts.ready, ...firstArt.map(decode)]), wait(7000)]).then(() => {
    loader.classList.add('done');
    lenis && lenis.start();
    ScrollTrigger.refresh();
    gsap.from('.gate .card-3d', { y: 60, opacity: 0, duration: 1.6, ease: 'power3.out', delay: 0.2 });
    gsap.from('.gate-hint > *', { y: 16, opacity: 0, duration: 1.2, stagger: 0.12, ease: 'power3.out', delay: 0.45 });
  });

  gsap.to('.bar-progress span', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });

  /* ---------- helpers ---------- */
  // Timeline scrubbed while the scene is pinned and still uncovered.
  const sceneTl = (sel) => {
    const el = document.querySelector(sel);
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: el, start: 'top top', scrub: 0.8, invalidateOnRefresh: true,
        end: () => `+=${Math.max(1, el.offsetHeight - 2 * innerHeight)}`,
      },
    });
    // positions below are fractions of the scene, so fix the timeline length at 1
    return tl.set({}, {}, 1);
  };
  // As a scene slides over the previous one, the previous stage recedes a little.
  document.querySelectorAll('.scene + .scene, .events + .save').forEach((next) => {
    const prev = next.previousElementSibling.querySelector('.stage');
    gsap.fromTo(prev, { scale: 1, '--dim': 0 }, {
      scale: 0.94, '--dim': 0.55, ease: 'none',
      scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true },
    });
  });

  /* ---------- 1 · the gatefold opens ---------- */
  gsap.set('.invite > *', { opacity: 0, y: 22 });
  sceneTl('.gate')
    .to('.gate-hint, .scroll-cue', { opacity: 0, y: -24, duration: 0.1 }, 0)
    .to('.flap-l', { rotateY: -172, duration: 0.5, ease: 'power1.inOut' }, 0.03)
    .to('.flap-r', { rotateY: 172, duration: 0.5, ease: 'power1.inOut' }, 0.03)
    .to('.flap .face', { '--shade': 1, duration: 0.25, ease: 'power1.in' }, 0.03)
    .to('.flap .face', { '--shade': 0.15, duration: 0.25, ease: 'power1.out' }, 0.28)
    .to('.card', { scale: () => (small() ? 0.94 : 0.9), duration: 0.5, ease: 'power1.inOut' }, 0.03)
    .to('.invite > *', { opacity: 1, y: 0, duration: 0.14, stagger: 0.035, ease: 'power2.out' }, 0.36)
    .to('.card', { scale: () => (small() ? 1 : 0.96), y: () => -innerHeight * 0.02, duration: 0.3, ease: 'power1.inOut' }, 0.7);

  /* ---------- 2 · the Pink City ---------- */
  sceneTl('.city')
    .fromTo('.city-sky', { yPercent: 0 }, { yPercent: 5, duration: 1 }, 0)
    .fromTo('.city-kites', { yPercent: 8, xPercent: -3 }, { yPercent: -10, xPercent: 4, duration: 1 }, 0)
    .fromTo('.city-palace', { yPercent: 22 }, { yPercent: 0, duration: 0.45, ease: 'power2.out' }, 0)
    .fromTo('.city-elephant', { x: () => -0.55 * innerWidth }, { x: () => 1.05 * innerWidth, duration: 0.95 }, 0.05)
    .from('.city-a .wi', { yPercent: 110, duration: 0.14, stagger: 0.012, ease: 'power3.out' }, 0.1)
    .from('.city-b', { opacity: 0, y: 24, duration: 0.16, ease: 'power2.out' }, 0.32);
  gsap.to('.city-elephant', { y: -6, rotation: 0.8, duration: 0.7, ease: 'sine.inOut', yoyo: true, repeat: -1 });

  /* ---------- 3 · the lotus pond ---------- */
  sceneTl('.pond')
    .fromTo('.pond-top', { yPercent: -70 }, { yPercent: 0, duration: 0.32, ease: 'power2.out' }, 0)
    .fromTo('.pond-bottom', { yPercent: 70 }, { yPercent: 0, duration: 0.32, ease: 'power2.out' }, 0)
    .fromTo('.pond-banana-l', { xPercent: -45 }, { xPercent: 0, duration: 0.36, ease: 'power2.out' }, 0.02)
    .fromTo('.pond-banana-r', { xPercent: 45 }, { xPercent: 0, duration: 0.36, ease: 'power2.out' }, 0.02)
    .fromTo('.fish-a', { x: () => -0.62 * innerWidth, xPercent: -100, yPercent: -30 }, { x: () => -0.01 * innerWidth, duration: 0.6 }, 0.08)
    .fromTo('.fish-b', { x: () => 0.62 * innerWidth, yPercent: -30 }, { x: () => 0.01 * innerWidth, duration: 0.6 }, 0.08)
    .fromTo('.fish-c', { x: () => 0.7 * innerWidth }, { x: () => -0.9 * innerWidth, duration: 0.9 }, 0.05)
    .from('.pond-names .wi', { yPercent: 110, duration: 0.16, stagger: 0.03, ease: 'power3.out' }, 0.24)
    .from('.pond-line .wi', { yPercent: 110, duration: 0.14, stagger: 0.01, ease: 'power3.out' }, 0.46);
  gsap.to('.fish-a, .fish-b', { y: 8, duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 0.8 });

  /* ---------- 4 · Pichwai ---------- */
  sceneTl('.pichwai')
    .fromTo('.pw-tree', { scale: 0.45, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.34, ease: 'back.out(1.3)', stagger: 0.04 }, 0)
    .fromTo('.pw-meadow', { yPercent: 100 }, { yPercent: 0, duration: 0.28, ease: 'power2.out' }, 0.04)
    .fromTo('.pw-stem', { yPercent: 100 }, { yPercent: 0, duration: 0.34, ease: 'power2.out' }, 0.14)
    .fromTo('.pw-cow-l', { x: () => -0.7 * innerWidth }, { x: 0, duration: 0.46, ease: 'power1.out' }, 0.18)
    .fromTo('.pw-cow-r', { x: () => 0.7 * innerWidth }, { x: 0, duration: 0.46, ease: 'power1.out' }, 0.18)
    .from('.pw-card', { opacity: 0, y: 44, duration: 0.18, ease: 'power2.out' }, 0.6);

  /* ---------- 5 · the invitation suite is dealt onto the table ---------- */
  const cards = gsap.utils.toArray('.ecard');
  const tilt = [-3.5, 2.5, -1.5, 3, -2.5];
  const deal = sceneTl('.events');
  deal.from('.events-head .eyebrow', { opacity: 0, y: 16, duration: 0.06 }, 0)
    .from('.events-head .wi', { yPercent: 110, duration: 0.08, stagger: 0.01, ease: 'power3.out' }, 0.02);
  cards.forEach((card, i) => {
    deal.fromTo(card,
      { y: () => innerHeight * 1.05, rotation: () => tilt[i] * 5, x: () => (small() ? 0 : (2 - i) * 40) },
      {
        y: () => (small() ? i * 10 : 0),
        x: () => (small() ? (i - 2) * 6 : 0),
        rotation: () => tilt[i] * (small() ? 1 : 0.5),
        duration: 0.13, ease: 'power3.out',
      },
      0.08 + i * 0.17);
  });

  /* ---------- 6 & 7 · reveals ---------- */
  gsap.set('.reveal', { opacity: 0, y: 36 });
  ScrollTrigger.batch('.reveal', {
    start: 'top 88%',
    onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1.1, stagger: 0.12, ease: 'power3.out', overwrite: true }),
  });
  gsap.utils.toArray('.save-title, .end-names').forEach((el) => {
    gsap.from(el.querySelectorAll('.wi'), {
      yPercent: 110, duration: 1.1, stagger: 0.035, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 86%' },
    });
  });
  gsap.fromTo('.end-birds img', { rotation: -24, scale: 0.86 }, {
    rotation: 12, scale: 1, ease: 'none',
    scrollTrigger: { trigger: '.end', start: 'top bottom', end: 'center center', scrub: 1 },
  });

  /* ---------- custom cursor ---------- */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const cur = document.querySelector('.cursor');
    const dot = cur.querySelector('.cursor-dot'), ring = cur.querySelector('.cursor-ring');
    const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3.out' });
    const ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3.out' });
    addEventListener('pointermove', (e) => {
      cur.classList.add('on');
      gsap.set(dot, { x: e.clientX, y: e.clientY });
      rx(e.clientX); ry(e.clientY);
      cur.classList.toggle('hover', !!e.target.closest('a, button'));
    });
  }

  /* ---------- add to calendar ---------- */
  function setupCalendar() {
    const EVENTS = {
      jaipur: {
        title: 'Ekshu & Anvita · Wedding', start: '20270219', end: '20270221', where: 'Jaipur, Rajasthan',
        desc: 'Haldi (19th morning)\\, Sangeet (19th night)\\, Phere (20th afternoon)\\, Reception (20th night).',
      },
      jabalpur: {
        title: 'Ekshu & Anvita · Reception', start: '20270226', end: '20270227', where: 'Jabalpur, Madhya Pradesh',
        desc: 'Reception in Jabalpur.',
      },
    };
    document.querySelectorAll('[data-cal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ev = EVENTS[btn.dataset.cal];
        const ics = [
          'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ekshu and Anvita//Save the Date//EN', 'BEGIN:VEVENT',
          `UID:${btn.dataset.cal}-2027@ekshu-anvita`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`,
          `DTSTART;VALUE=DATE:${ev.start}`, `DTEND;VALUE=DATE:${ev.end}`,
          `SUMMARY:${ev.title}`, `LOCATION:${ev.where}`,
          `DESCRIPTION:${ev.desc} Venues and timings will follow with the formal invitation.`,
          'END:VEVENT', 'END:VCALENDAR',
        ].join('\r\n');
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
        a.download = `ekshu-anvita-${btn.dataset.cal}.ics`;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 0);
      });
    });
  }
})();
