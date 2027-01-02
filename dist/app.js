(() => {
  'use strict';
  const menuButton = document.querySelector('.menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  function closeMenu() { mobileNav.hidden = true; menuButton.setAttribute('aria-expanded', 'false'); menuButton.setAttribute('aria-label', 'Menu openen'); }
  menuButton.addEventListener('click', () => { const opening = mobileNav.hidden; mobileNav.hidden = !opening; menuButton.setAttribute('aria-expanded', String(opening)); menuButton.setAttribute('aria-label', opening ? 'Menu sluiten' : 'Menu openen'); });
  mobileNav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !mobileNav.hidden) { closeMenu(); menuButton.focus(); } });
  matchMedia('(min-width: 951px)').addEventListener('change', event => { if (event.matches) closeMenu(); });

  // Keep the local photo until a visitor chooses to load YouTube.
  const film = document.getElementById('video');
  film?.querySelector('.film-play')?.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    const videoId = new URL(event.currentTarget.href).searchParams.get('v');
    const player = document.createElement('iframe');
    player.title = 'SRC TV – Schaatsen in Opheusden, 28 december 2026';
    player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    player.allowFullscreen = true;
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    player.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0`;
    film.classList.add('film-active');
    film.querySelector('.film-player').replaceChildren(player);
    player.focus({ preventScroll: true });
  });

  // Eén week vóór de kerstvakantie. De herinnering is geen bevestigde opening.
  const ticket = document.querySelector('.winter-ticket');
  if (!ticket) return;
  const target = ticket.querySelector('time').dateTime;
  const deadline = Date.parse(target);
  const clock = ticket.querySelector('[role="timer"]');
  const reminder = ticket.querySelector('#calendar-download');
  const fields = [...clock.querySelectorAll('[data-unit]')];
  const singular = { days:'dag', hours:'uur', minutes:'minuut', seconds:'seconde' };
  const plural = { days:'dagen', hours:'uur', minutes:'minuten', seconds:'seconden' };
  let timer;
  function tick() {
    clearTimeout(timer);
    if (document.hidden) return;
    const remaining = deadline - Date.now();
    if (!(remaining > 0)) {
      clock.hidden = reminder.hidden = true;
      ticket.querySelector('#countdown-title').textContent = 'Winter in de Betuwe';
      ticket.querySelector('.ticket-date').textContent = 'Volg de ijsbaan op Facebook voor het laatste nieuws.';
      return;
    }
    const seconds = Math.ceil(remaining / 1000);
    const values = {
      days: Math.floor(seconds / 86400), hours: Math.floor(seconds / 3600) % 24,
      minutes: Math.floor(seconds / 60) % 60, seconds: seconds % 60
    };
    for (const field of fields) {
      const unit = field.dataset.unit;
      const number = values[unit];
      const text = String(number).padStart(2, '0');
      if (field.textContent === text) continue;
      field.textContent = text;
      field.nextSibling.textContent = (number === 1 ? singular : plural)[unit];
    }
    clock.hidden = reminder.hidden = false;
    timer = setTimeout(tick, remaining % 1000 || 1000);
  }
  tick();
  document.addEventListener('visibilitychange', tick);
  window.addEventListener('pageshow', tick);

  reminder.addEventListener('click', () => {
    const day = target.slice(0, 10).replaceAll('-', '');
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const content = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//IJsbaan Neder-Betuwe//Herinnering//NL',
      'BEGIN:VEVENT', 'UID:nieuws-' + day + '@ijsbaannederbetuwe.nl', 'DTSTAMP:' + stamp,
      'DTSTART;VALUE=DATE:' + day, 'SUMMARY:Bekijk het nieuws van IJsbaan Neder-Betuwe',
      'DESCRIPTION:Bekijk de plannen op https://ijsbaannederbetuwe.nl/#bezoek',
      'URL:https://ijsbaannederbetuwe.nl/#bezoek', 'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT10H',
      'DESCRIPTION:Bekijk het nieuws van IJsbaan Neder-Betuwe', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR', ''
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([content], {type:'text/calendar;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ijsbaan-herinnering-' + day + '.ics';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
})();
