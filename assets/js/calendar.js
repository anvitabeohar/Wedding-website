// Add-to-calendar buttons: each downloads an all-day .ics event.
(() => {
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
  setupCalendar();
})();
