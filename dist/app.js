(() => {
  'use strict';
  const config = window.IJSBAAN;
  const edition = config.editions.find(item => item.id === config.activeEdition);
  if (!edition) throw new Error('De actieve editie ontbreekt.');
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `assets/icons.svg#${name}`);
    svg.append(use);
    return svg;
  }
  const formatDate = (iso, options = { day: 'numeric', month: 'long', year: 'numeric' }) =>
    new Intl.DateTimeFormat('nl-NL', { ...options, timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
  const setText = (selector, value) => document.querySelectorAll(selector).forEach(el => { el.textContent = value; });
  setText('[data-place]', edition.place);
  setText('[data-venue]', `${edition.location}, ${edition.place}`);
  setText('[data-location]', edition.location);
  setText('[data-season]', `Winter ${edition.season}`);
  setText('[data-schedule-season]', edition.season);
  if (edition.start) {
    setText('[data-date]', edition.end ? `${formatDate(edition.start)} – ${formatDate(edition.end)}` : `Vanaf ${formatDate(edition.start)}`);
    const shortDate = iso => formatDate(iso, { day: 'numeric', month: 'long' });
    setText('[data-date-heading]', edition.end ? `${shortDate(edition.start)} – ${shortDate(edition.end)}` : `Vanaf ${shortDate(edition.start)}`);
  }
  const address = edition.streetAddress
    ? `${edition.streetAddress}, ${edition.postalCode} ${edition.place}`
    : `${edition.location}, ${edition.place}`;
  const map = document.getElementById('map-link');
  map.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  const list = document.getElementById('edition-list');
  list.replaceChildren(...config.editions.map(item => {
    const row = document.createElement('article');
    row.className = `edition-item${item.id === edition.id ? ' current' : ''}`;
    const years = document.createElement('div'); years.className = 'edition-year';
    const [year, nextYear] = item.season.split(' / ');
    years.append(document.createTextNode(`${year} `));
    if (nextYear) { const span = document.createElement('span'); span.textContent = `/ ${nextYear}`; years.append(span); }
    const name = document.createElement('h3'); name.textContent = item.place;
    const status = document.createElement('span'); status.className = 'edition-status';
    status.textContent = item.id === edition.id ? 'DEZE WINTER' : item.status === 'next' ? 'VOLGENDE EDITIE' : 'BINNENKORT MEER';
    const action = document.createElement(item.id === edition.id ? 'a' : 'span');
    if (item.id === edition.id) { action.href = '#bezoek'; action.setAttribute('aria-label', `Bekijk de editie ${item.place}`); action.append(icon('arrow-up-right')); }
    else { action.className = 'edition-symbol'; action.setAttribute('aria-hidden', 'true'); action.append(icon('snowflake')); }
    row.append(years, name, status, action); return row;
  }));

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

  document.getElementById('calendar-download').addEventListener('click', () => {
    if (!edition.start) return;
    const nextDay = new Date(`${edition.end || edition.start}T12:00:00Z`); nextDay.setUTCDate(nextDay.getUTCDate() + 1);
    const escape = value => value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
    const content = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//IJsbaan Neder-Betuwe//Wintereditie//NL', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', `UID:${edition.id}-start@ijsbaan-neder-betuwe`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`, `DTSTART;VALUE=DATE:${edition.start.replaceAll('-', '')}`, `DTEND;VALUE=DATE:${nextDay.toISOString().slice(0, 10).replaceAll('-', '')}`, `SUMMARY:${escape(`IJsbaan ${edition.place}`)}`, `LOCATION:${escape(address)}`, 'DESCRIPTION:Bekijk de openingstijden en sluitingsdagen op de website.', 'URL:https://ijsbaannederbetuwe.nl/#openingstijden', 'TRANSP:TRANSPARENT', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
    const url = URL.createObjectURL(new Blob([content], { type: 'text/calendar;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = `ijsbaan-${edition.id}.ics`; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
})();
