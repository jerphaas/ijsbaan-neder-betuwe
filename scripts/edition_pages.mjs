// Public, season-specific pages. Keep these URLs when the next winter opens.
export const escapeHtml = text => text.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const esc = escapeHtml;
const format = (iso, options) => new Intl.DateTimeFormat('nl-NL', {timeZone:'UTC',...options}).format(new Date(iso));
const fullDate = iso => format(iso,{day:'numeric', month:'long', year:'numeric'});
const interval = times => times.map(time => time.replace(':','.')).join(' – ');

function scheduleRow(day) {
  const date = format(day.iso,{weekday:'long',day:'numeric',month:'long'});
  const note = day.reason || day.note;
  const times = day.closed ? 'Gesloten' : day.until ? `Tot ${day.until.replace(':','.')}<small>Daarna gesloten</small>`
    : interval(day.times) + (day.overnight ? `<br>${interval(day.overnight)}<small>tot 1 januari</small>` : '');
  return `          <tr${day.closed?' class="closed"':''} id="dag-${day.iso}">
            <th scope="row"><time datetime="${day.iso}">${date}</time>${note?`<small>${esc(note)}</small>`:''}</th>
            <td>${times}</td>
          </tr>`;
}

export function editionPages({edition, hours, base, brand, metadata, cover}) {
  if (edition?.id !== 'opheusden-2026' || !edition.start || !edition.end ||
      edition.openingHours?.status !== 'confirmed' || edition.openingHours.through !== edition.end ||
      !edition.streetAddress || !edition.postalCode) {
    throw new Error('Controleer de editie, het bezoekadres, de einddatum en alle publieksuren voor publicatie.');
  }
  const days = [];
  for (let ms = Date.parse(edition.start); ms <= Date.parse(edition.end); ms += 86400000) {
    days.push(hours.day(edition,new Date(ms).toISOString().slice(0,10)));
  }
  const season = edition.season.replaceAll(' ','');
  const rink = `IJsbaan ${edition.place}`;
  const period = `van ${fullDate(edition.start)} t/m ${fullDate(edition.end)}`;
  const address = `${edition.streetAddress}, ${edition.postalCode} ${edition.place}`;
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  const venue = {
    '@type':'Place','@id':`${base}#${edition.id}`, name:rink, url:base, hasMap:map,
    address:{'@type':'PostalAddress', streetAddress:edition.streetAddress, postalCode:edition.postalCode,
      addressLocality:edition.place, addressRegion:'Gelderland', addressCountry:'NL'}
  };
  const guide = {file:`openingstijden-${edition.id}.html`};
  const watch = {file:`video-ijsbaan-${edition.id}.html`};
  const guideUrl = base + guide.file;
  const videoUrl = base + watch.file;

  // One event for the entire temporary rink. The Dutch winter edition is on CET.
  // Overnight hours belong to the starting date, not a second opening on 1 January.
  const openingHoursSpecification = days.flatMap(day => {
    if (day.until) return [];
    const sessions = day.closed ? [['00:00','00:00']] : [day.times];
    if (day.overnight) sessions.push(day.overnight);
    return sessions.map(([opens,closes]) => ({
      '@type':'OpeningHoursSpecification', validFrom:day.iso, validThrough:day.iso, opens, closes
    }));
  });
  const event = {
    '@type':'Event','@id':`${guideUrl}#evenement`, url:guideUrl, name:`${rink} ${season}`,
    description:`Overdekt schaatsen op het grasveld voor het gemeentehuis in ${edition.place}. Een schaatsmunt kost € 5 en schaatsen lenen is gratis. Handschoenen zijn verplicht.`,
    startDate:`${edition.start}T${days[0].times[0]}:00+01:00`,
    endDate:`${edition.end}T${days.at(-1).times[1]}:00+01:00`,
    eventStatus:'https://schema.org/EventScheduled', eventAttendanceMode:'https://schema.org/OfflineEventAttendanceMode',
    image:[cover.url,`${base}assets/samen-op-het-ijs.jpg`], location:{...venue, openingHoursSpecification},
    organizer:{'@type':'Organization', name:'Stichting Evenementen Opheusden'},
    offers:{'@type':'Offer', name:'Schaatsmunt met gratis leenschaatsen', price:5, priceCurrency:'EUR',
      availableAtOrFrom:{'@id':venue['@id']}}
  };
  const id = 'jdE7zPho5rs';
  const video = {
    '@type':'VideoObject', '@id':`${videoUrl}#reportage`, url:videoUrl, inLanguage:'nl-NL',
    name:'Schaatsen in Opheusden tijdens de kerstvakantie van 2026',
    description:'SRC TV ging op maandagochtend langs bij de overdekte ijsbaan in Opheusden. Kijk mee hoe kinderen en volwassenen samen schaatsen in de kerstvakantie.',
    uploadDate:'2026-12-28T16:46:28+01:00', duration:'PT1M45S', creator:{'@type':'Organization',name:'SRC TV'},
    thumbnailUrl:`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
    embedUrl:`https://www.youtube-nocookie.com/embed/${id}`,
    contentLocation:venue, about:{'@id':event['@id']}
  };

  function layout(data, body, scripts='') {
    return `<!doctype html>
<html lang="nl">
<head>
  <!-- Gegenereerd via scripts/edition_pages.mjs en scripts/update_seo.mjs -->
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#104a38">
  ${metadata(data)}
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="fonts.css">
  <link rel="stylesheet" href="edition-pages.css">${scripts}
</head>
<body>
  <a class="skip" href="#inhoud">Ga naar de inhoud</a>
  <header><nav aria-label="Kruimelpad">
    <a href="./"><img src="assets/logo-ijsbaan-480-3926743cd5.webp" width="160" height="80" alt="${brand}"></a>
    <span aria-hidden="true">/</span><span aria-current="page">${esc(data.crumb)}</span>
  </nav></header>
  <main id="inhoud">${body}
  </main>
  <footer>
    <a href="./">${brand}</a>
    <a href="./#vragen">Veelgestelde vragen</a>
    <a href="./#contact">Contact</a>
  </footer>
</body>
</html>
`;
  }

  guide.html = layout({
    url:guideUrl, title:`Openingstijden en prijzen ${rink} ${season}`,
    description:`Wanneer is de ijsbaan in ${edition.place} open? Bekijk de tijden per dag, ook met Oud en Nieuw. Een schaatsmunt kost € 5 inclusief leenschaatsen. Plan je route.`,
    entity:event, crumb:'Openingstijden en prijzen'
  }, `
    <section class="lead">
      <div>
        <p class="label">${rink} · ${season}</p>
        <h1>Openingstijden <br>en prijzen</h1>
        <p>Overdekt schaatsen in ${edition.place} ${period}, op het grasveld voor het gemeentehuis.</p>
        <p class="today" data-today-opening data-edition="${edition.id}" hidden><span data-nosnippet><time data-today-date></time> <strong data-today-text></strong><small data-today-note hidden></small></span></p>
        <div class="shortcuts"><a href="#rooster">Alle tijden</a><a href="#dag-2026-12-31">Oud en Nieuw</a><a href="#route">Route</a></div>
      </div>
      <img src="assets/samen-op-het-ijs-640-c3888d4a09.webp" alt="Schaatsers op de overdekte baan onder de feestverlichting" width="640" height="360" fetchpriority="high">
    </section>
    <div class="columns">
      <aside>
        <h2>Wat kost schaatsen?</h2>
        <p>Een schaatsmunt kost <strong>€ 5</strong>. Je koopt de munt op de baan en mag tot het einde van de publieksuren schaatsen.</p>
        <p><strong>Schaatsen lenen is gratis.</strong> Neem zelf handschoenen mee. Die zijn verplicht op het ijs.</p>
        <h2 id="route">Adres en route</h2>
        <p>${esc(edition.location)}<br>${esc(edition.streetAddress)}<br>${esc(edition.postalCode)} ${esc(edition.place)}</p>
        <a class="button" href="${esc(map)}">Open in Google Maps <span aria-hidden="true">↗</span></a>
        <p><a href="${watch.file}">Bekijk de reportage van SRC TV</a></p>
        <p><a href="./#programma">Activiteiten op de ijsbaan</a></p>
      </aside>
      <section>
        <h2 id="rooster">Wanneer kun je het ijs op?</h2>
        <table>
          <caption>Alle publieksuren van ${rink} ${season}</caption>
          <thead><tr><th scope="col">Datum</th><th scope="col">Open (uur)</th></tr></thead>
          <tbody>
${days.map(scheduleRow).join('\n')}
          </tbody>
        </table>
      </section>
    </div>
    <p class="credit">Een initiatief in samenwerking met Stichting Evenementen Opheusden en Ondernemers Vereniging Opheusden.</p>`, `
  <script defer src="edition.js"></script>
  <script defer src="opening-hours.js"></script>
  <script defer src="today.js" blocking="render"></script>`);

  watch.html = layout({
    url:videoUrl, title:`Video van ${rink} in de kerstvakantie 2026 | SRC TV`,
    description:video.description, entity:video, crumb:'Video uit Opheusden',
    image:{'@type':'ImageObject',url:video.thumbnailUrl,width:1280,height:720,caption:video.name}
  }, `
    <article>
      <p class="label">SRC TV · <time datetime="${video.uploadDate}">28 december 2026</time> · 1 min 45 sec</p>
      <h1>Kerstvakantie op de ijsbaan in Opheusden</h1>
      <iframe src="${video.embedUrl}" title="${esc(video.name)} – SRC TV" width="960" height="540" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
      <p>${esc(video.description)}</p>
      <p><a href="https://www.youtube.com/watch?v=${id}">Bekijk de reportage van SRC TV op YouTube</a></p>
      <a class="button" href="${guide.file}">Openingstijden, prijzen en route <span aria-hidden="true">→</span></a>
    </article>`);
  return {guide,watch,venue,period,video};
}
