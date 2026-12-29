(() => {
  'use strict';
  const notice = document.querySelector('[data-today-opening]');
  const edition = window.IJSBAAN.editions.find(item => item.id === window.IJSBAAN.activeEdition);
  if (!notice || !window.IJSBAAN_HOURS) return;
  let displayedKey;
  function refresh() {
    const current = window.IJSBAAN_HOURS.today(edition);
    const key = current ? `${current.iso}|${current.text}` : '';
    if (key === displayedKey) return;
    displayedKey = key;
    notice.hidden = !current;
    if (!current) return;
    const date = notice.querySelector('[data-today-date]');
    if (date) {
      date.dateTime = current.iso;
      date.textContent = new Intl.DateTimeFormat('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(current.iso + 'T12:00:00Z'));
    }
    notice.querySelector('[data-today-text]').textContent = current.text;
    const note = notice.querySelector('[data-today-note]');
    note.textContent = current.reason || current.note;
    note.hidden = !note.textContent;
  }
  refresh();
  // Refresh when an open tab crosses midnight, reaches the overnight closing time or returns from the background.
  setInterval(refresh, 60_000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
})();
