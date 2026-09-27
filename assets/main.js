/*
 * Scroll engine. Each [data-scene] is a tall section whose .stage sticks to the viewport.
 * Elements inside with data-from / data-to get --t: 0→1 as the scene's scroll progress
 * moves through that window. CSS turns --t into motion.
 */
(() => {
  const scenes = [...document.querySelectorAll('[data-scene]')];
  const bar = document.querySelector('.progress span');
  const clamp = (v) => Math.min(1, Math.max(0, v));

  const items = scenes.map((scene) => ({
    scene,
    parts: [...scene.querySelectorAll('[data-from]')].map((el) => ({
      el, from: +el.dataset.from, to: +el.dataset.to,
    })),
  }));

  // Horizontal scene: its height is whatever it takes to scroll the track fully sideways.
  const horizontal = document.querySelector('[data-horizontal]');
  const track = horizontal && horizontal.querySelector('.track');
  function sizeHorizontal() {
    if (!track) return;
    const travel = Math.max(0, track.scrollWidth - window.innerWidth);
    horizontal.style.setProperty('--travel', `${travel}px`);
    horizontal.style.height = `${window.innerHeight + travel * 1.1}px`;
  }

  let queued = false;
  function update() {
    queued = false;
    const vh = window.innerHeight;
    for (const { scene, parts } of items) {
      const r = scene.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) continue;
      const p = clamp(-r.top / Math.max(1, scene.offsetHeight - vh));
      for (const { el, from, to } of parts) {
        el.style.setProperty('--t', clamp((p - from) / (to - from)).toFixed(4));
      }
    }
    const doc = document.documentElement;
    bar.style.transform = `scaleX(${clamp(window.scrollY / (doc.scrollHeight - vh))})`;
  }
  const request = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };

  sizeHorizontal();
  update();
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', () => { sizeHorizontal(); request(); });
  document.fonts && document.fonts.ready.then(() => { sizeHorizontal(); request(); });

  // One-off reveals for the static sections.
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }, { threshold: 0.2 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  // Add-to-calendar: an all-day .ics event per city.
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
})();
