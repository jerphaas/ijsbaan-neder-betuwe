// Both the day notice and the timetable use this confirmed edition schedule.
(() => {
  'use strict';
  const localDate = now => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam' }).format(now);
  const clock = value => value.replace(':', '.');
  function day(edition, iso) {
    const hours = edition?.openingHours;
    if (!hours || !edition.start || !hours.through || iso < edition.start || iso > hours.through || (edition.end && iso > edition.end)) return null;
    const date = new Date(`${iso}T12:00:00Z`);
    const weekday = date.getUTCDay();
    date.setUTCDate(date.getUTCDate() - 1);
    const previous = date.toISOString().slice(0, 10);
    const reason = hours.closedDates?.[iso] || '';
    // A night session can end on a day without any daytime opening.
    const closed = Boolean(reason) || (hours.closedWeekdays || []).includes(weekday);
    const until = closed && hours.specialDates?.[previous]?.overnight?.[1];
    if (until) return { iso, weekday, reason, closed: false, note: '', times: ['00:00', until], until };
    const special = hours.specialDates?.[iso];
    const school = !closed && iso >= hours.schoolStart && iso <= hours.schoolEnd;
    const reservation = hours.schoolReservation?.map(clock).join('–');
    const note = closed ? '' : special?.note || (school ? `${reservation ? reservation + ' uur: ' : ''}alleen scholen` : '');
    return { iso, weekday, reason, closed, note, overnight: special?.overnight, times: special?.times || (school ? hours.schoolDay : hours.dayOff) };
  }
  function today(edition, now = new Date()) {
    if (edition?.openingHours?.status !== 'confirmed') return null;
    const current = day(edition, localDate(now));
    if (!current) return null;
    if (current.until) {
      const time = new Intl.DateTimeFormat('nl-NL', { timeZone: 'Europe/Amsterdam', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now);
      const closed = time >= current.until;
      const text = closed ? `De ijsbaan is sinds ${clock(current.until)} uur gesloten.`
        : `De ijsbaan is nog open tot ${clock(current.until)} uur. Daarna zijn we vandaag gesloten.`;
      return { ...current, closed, text };
    }
    if (current.overnight) {
      const [start, end] = current.times.map(clock);
      const [evening, morning] = current.overnight.map(clock);
      return { ...current, text: `Vandaag open van ${start} tot ${end} uur en van ${evening} tot ${morning} uur vannacht.` };
    }
    const text = current.closed ? 'Vandaag is de ijsbaan gesloten.' : current.times.length === 1
      ? `Vandaag is de ijsbaan geopend vanaf ${clock(current.times[0])} uur.`
      : `Vandaag is de ijsbaan geopend van ${clock(current.times[0])} tot ${clock(current.times[1])} uur.`;
    return { ...current, text };
  }
  window.IJSBAAN_HOURS = Object.freeze({ day, today, localDate });
})();
