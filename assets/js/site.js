/*
 * Hero: the two hands are scrubbed together across the first 100vh of scroll (the hero is 200vh
 * tall with a sticky stage and snap points at its start and end). After that, every event is a
 * full-screen painting and CSS scroll-snap moves one event per scroll.
 */
(() => {
  const html = document.documentElement;
  const loader = document.querySelector('.loader');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const decode = (img) => (img.decode ? img.decode().catch(() => {}) : Promise.resolve());

  setupCalendar();
  setupDots();

  const ready = Promise.race([Promise.all([document.fonts.ready, ...[...document.querySelectorAll('.hero img')].map(decode)]), wait(6000)]);

  if (reduced || !window.gsap || !window.ScrollTrigger) {
    html.classList.add('static');
    ready.then(() => loader.classList.add('done'));
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  // hands start apart, the lower text waits for them
  gsap.set('.p-left', { xPercent: -34, yPercent: 6, rotation: -3 });
  gsap.set('.p-right', { xPercent: 30, yPercent: -8, rotation: 2 });
  gsap.set('.p-bottom > *', { opacity: 0, y: 20 });

  ready.then(() => {
    loader.classList.add('done');
    ScrollTrigger.refresh();
    gsap.from('.painting', { scale: 1.08, duration: 2.4, ease: 'power2.out' });
    gsap.from('.p-top > *', { y: 18, opacity: 0, duration: 1.4, stagger: 0.15, ease: 'power3.out', delay: 0.4 });
  });

  gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '.hero', start: 'top top', end: () => `+=${innerHeight}`, scrub: 0.6, invalidateOnRefresh: true },
  })
    .to('.scroll-cue', { opacity: 0, duration: 0.1 }, 0)
    .to('.p-bg', { scale: 1.05, duration: 1 }, 0)
    .to('.p-left', { xPercent: 5, yPercent: 0, rotation: 0, duration: 0.7, ease: 'power2.inOut' }, 0)
    .to('.p-right', { xPercent: 0, yPercent: 0, rotation: 0, duration: 0.75, ease: 'power2.inOut' }, 0.05)
    .to('.p-bottom > *', { opacity: 1, y: 0, duration: 0.2, stagger: 0.06, ease: 'power2.out' }, 0.55);

  // each event: the painting settles as it arrives, the words rise in once it's in view
  gsap.utils.toArray('.event').forEach((ev) => {
    gsap.fromTo(ev.querySelector('.e-art'), { scale: 1.06 }, {
      scale: 1, ease: 'none',
      scrollTrigger: { trigger: ev, start: 'top bottom', end: 'top top', scrub: true },
    });
    gsap.from(ev.querySelectorAll('.e-copy > *'), {
      y: 30, opacity: 0, duration: 1.1, stagger: 0.1, ease: 'power3.out',
      scrollTrigger: { trigger: ev, start: 'top 45%', toggleActions: 'play none none reverse' },
    });
  });

  function setupDots() {
    const dots = [...document.querySelectorAll('.dots a')];
    const targets = dots.map((d) => document.querySelector(d.getAttribute('href')));
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) dots.forEach((d, i) => d.classList.toggle('on', targets[i] === e.target));
    }, { threshold: 0.4 });
    targets.forEach((t) => io.observe(t));
  }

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
