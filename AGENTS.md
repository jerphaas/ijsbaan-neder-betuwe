# Projectafspraken

- Dit is een Nederlandstalige website voor IJsbaan Neder-Betuwe. Algemene inhoud blijft statisch. Op uitdrukkelijk verzoek van 14 september 2026 verwerkt een PHP/MySQL-backend nu sponsoraanvragen, logo-upload en SMTP-mail.
- Houd de merknaam onafhankelijk van de locatie. Opheusden 2026/2027 is afgesloten. Behoud de bijbehorende sponsorprofielen en het archief via activeEdition. Gebruik applicationEdition voor nieuwe aanvragen voor Neder-Betuwe 2027/2028. Dodewaard wordt onderzocht en is nog niet bevestigd. De teller gaat naar 18 december 2027, één week voor de kerstvakantie. Openingsdatum en tijden volgen. Andere locaties kunnen aan `dist/edition.js` worden toegevoegd.
- De primaire website is https://ijsbaannederbetuwe.nl/. Na een gevalideerde wijziging en Git-commit/push publiceert `.github/workflows/hosting.yml` automatisch naar de primaire hosting. Volg de run tot voltooiing en controleer de verse website en `site-version.json`. GitHub Pages blijft een aparte automatische kopie. `python scripts/publish.py --publish` is alleen de lokale noodroute; niet tegelijk met een Actions-run uitvoeren.
- De bestaande hostinglogin is lokaal versleuteld opgeslagen in `.deploy/ftp-login.dpapi` (Windows DPAPI). Hergebruik `scripts/hosting.py` en `deploy.json`; vraag niet opnieuw om de verstrekte gegevens. De gecontroleerde FTPS-host is `vserver99.axc.eu`, poort 21, webmap `/domains/ijsbaannederbetuwe.nl/public_html`. De alias `ftp.ijsbaannederbetuwe.nl` heeft niet de certificaatnaam. Gebruik certificaatcontrole en TLS-sessiehergebruik; geen onversleutelde FTP of uitgeschakelde verificatie. Details staan in README.md.
- `work/`, `.deploy/` en `__pycache__/` zijn lokaal en genegeerd. Upload de gecommitte inhoud van `dist/` naar de webmap en `server/` via het publicatiescript naar `sponsor-private/app/`; laat overige hostingbestanden, configuratie en uploads ongemoeid. Het publicatiescript maakt reservekopieën en controleert alle publieke bestanden via HTTPS. Behoud dit bij latere aanpassingen.
- De GitHub workflow vereist repositoryvariabele `IJSBAAN_AUTO_DEPLOY=true` en environment `production`, beperkt tot `main`, met secrets `IJSBAAN_FTP_PASSWORD`, `IJSBAAN_MAINTENANCE_KEY` en `IJSBAAN_CONFIG_SHA256`. Controleer de daadwerkelijke configuratie/runstatus; aanwezigheid van de workflow bewijst geen activatie. Op 17 september blokkeerde automatische goedkeuringscontrole de eerste overdracht van sleutels naar GitHub; expliciete toestemming is nodig voordat die overdracht wordt hervat. Geen volledige database-/SMTP-config naar GitHub. Vóór overschrijven staat de gecontroleerde back-up buiten de webmap in `sponsor-private/deploy-backups/`; upload deze niet als openbaar Actions-artifact. Configuratiefingerprint, certificaatcontrole, TLS-sessiehergebruik en live versiecontrole blijven verplicht. Een code-deploy voegt geen wachtende sponsorprofielen toe.
- Houd bedragen, munten, contactgegevens en datums brongetrouw. Verzin geen openingstijden, ticketvoorwaarden, sponsoren of voorzieningen.
- Sponsorpakketten worden aangevraagd in het bestaande modalvenster. Sla eerst op in MySQL, mail daarna via info@ijsbaannederbetuwe.nl naar Ton (tonkeuken@gmail.com) en de sponsor. Optionele logo’s blijven buiten de webmap en gaan als bijlage naar Ton. Dit is door de opdrachtgever expliciet gevraagd. Geen PDF-stap in de aanvraagflow. Een aanvraag is geen definitieve acceptatie of betaling.
- Gebruik de bestaande GitHub CLI-aanmelding buiten de sandbox voor account `jerphaas`. Een fout van `gh auth status` binnen de Windows-sandbox bewijst niet dat het token ongeldig is; deze sessie is op 10 september 2026 buiten de sandbox gevalideerd. Geen tokens afdrukken of opslaan.
- Controleer desktop en mobiel, menubediening, sponsordialoog, upload, opslag, daadwerkelijke SMTP-verzending en gedeployde versie bij wijzigingen aan die onderdelen.
- Houd de sponsorpakketten compact: bedrag, munten en een korte samenvatting op de kaart, alle voordelen in het keuzevenster. Op mobiel twee kolommen; voorkom opnieuw grote, hoge kaarten.
- Behoud de vergelijkingsmodal bij sponsorpakketten: alle zes op desktop en twee selecteerbare pakketten op mobiel/tablet. Vergelijken vanuit een ingevuld aanvraagformulier moet de gegevens behouden. `sponsorComparison` en `sponsorPackages` in `dist/edition.js` moeten inhoudelijk gelijk blijven; neem niet aan dat hogere pakketten ieder voordeel van lagere pakketten overnemen.
- Gebruik de lokale Lucide-iconen voor één consistente stijl. Houd sneeuw subtiel en beperkt tot de hoofdfoto, met een pauzeknop en respect voor minder beweging.
- Schrijf warme, concrete Nederlandse teksten zonder herhaalde slogans. Behoud alle bedragen, voorwaarden en bronfeiten bij het inkorten.
- De gewenste uitstraling is speels en winters: “Winter vier je samen”, handgeschreven accenten, fotolabels, zachte vormen en compacte sponsortickets. Houd praktische gegevens rustig en goed leesbaar; maak er bij volgende aanpassingen geen zakelijke standaardkaarten van.
- De opdrachtgever verduidelijkte bij de cozy-aanpassing: de bestaande site moet hetzelfde blijven, met slechts een kleine twist. Behoud de volledige fotohero, indeling, lettertypen en teksten. Gebruik warmte of kinderlijke illustraties alleen als kleine accenten; maak geen nieuw prentenboekontwerp.
- Openingstijden voor Opheusden 2026/2027. Normaal maandag t/m zaterdag 10.00–20.00 uur. Vrijdag 11 december openingsavond 19.00–22.00 uur, zonder entree. 14–18 december overdag schoolschaatsen, publiek 15.00–20.00 uur. 24 en 31 december 10.00–16.00 uur. Extra open van 31 december 22.00 uur tot 1 januari 02.00 uur, de rest van 1 januari gesloten. 25/26 december en zondagen gesloten. Leenschaatsen zijn gratis bij een schaatsmunt van € 5 (bevestigd 29 december 2026). De laatste schaatsdag is zaterdag 2 januari 2027 van 10.00 tot 14.00 uur. De vergunning en het gepubliceerde programma staan in README.md. Bewaar het historische rooster op de archiefpagina. De agendadownload is nu een herinnering voor de nieuwe winter.
- SEO-onderhoud: voer na inhoudelijke wijzigingen `node scripts/update_seo.mjs` en `python scripts/check_seo.py` uit vóór de commit. De publicatie voert dezelfde controle uit. Na publicatie ook `python scripts/check_seo.py --live`. Behoud canonical, sitemap en Nederlandse alt-teksten. Decoratieve illustraties houden een lege alt-tekst en `aria-hidden`.
- Behoud `dist/google4244cf326cd58185.html` exact: dit is het door de opdrachtgever aangeleverde Google Search Console-verificatiebestand. Publicatie ervan is gecontroleerd op 10 september 2026. Claim geen afgeronde Google-verificatie, sitemapaanmelding of indexering zonder bewijs uit Search Console.
- Optimaliseer nieuwe afbeeldingen via `scripts/optimize_images.py` en werk vervolgens de SEO bij. Behoud de bronfoto's en gebruik de gegenereerde WebP-bestanden met inhoudshash; pas cachebeleid niet aan naar langdurige caching van HTML/JS met vaste bestandsnamen.

- PHP is op verzoek van de opdrachtgever op 14 september 2026 via DirectAdmin > Select PHP version verhoogd van 7.4 naar 8.5. Actuele runtime 8.5.6 op het domein bevestigd; PDO MySQL, GD, fileinfo, mbstring en OpenSSL nodig.
- Nieuwe database- en SMTP-gegevens staan lokaal versleuteld in `.deploy/sponsor-secrets.dpapi`. Op de server staat `sponsor-private/config.json` buiten `public_html`, met rechten 600. Nooit deze gegevens naar GitHub, HTML, logs of de chat schrijven. Gebruik `scripts/sponsor_admin.py` voor gezondheid en gerichte retries.
- Bewerk pakketfeiten in `dist/edition.js` en draai `node scripts/update_sponsor_catalog.mjs`; de backend vertrouwt alleen de gegenereerde catalogus. Voer catalogus- en SEO-controles uit voor commit/publicatie. GitHub Pages bevat geen PHP; sponsorlinks gaan naar het primaire domein.
- Dubbele verzending met hetzelfde formuliertoken maakt geen tweede aanvraag. Houd referenties, mailstatus per ontvanger en herhaalbare pending-mails intact. Status `uncertain`/`sending` na een onderbroken SMTP-verzending vereist controle van mailserverlogs voordat opnieuw versturen overwogen wordt.

- Sponsorbeheer is beschikbaar via `https://ijsbaannederbetuwe.nl/beheer/`. De gebruiker opent `Open sponsorbeheer.cmd` op deze pc; die hergebruikt DPAPI via `scripts/open_sponsor_admin.py` en een eenmalig ticket (5 minuten). Browserherkenning duurt maximaal 30 dagen; geen SMTP-/FTP-wachtwoord in de beheerlogin. Geen permanente inloglinks of tickets in logs/chat/Git.
- Sponsoraanvragen blijven uitsluitend lezen/downloaden. Op verzoek van 14 september 2026 heeft het beheer daarnaast bewerkbare sponsorprofielen voor de website: naam, website, logo, zichtbaarheid, editie, volgorde en privébijdrage. Profielen staan in `sponsor_profiles`, apart van aanvragen. Publicatie van een profiel verstuurt geen mail. Testaanvragen kunnen niet worden overgenomen. Behoud no-store/noindex, sessiecontrole, CSRF, conflictdetectie via revision, ticket-hergebruikpreventie en logoutrevocatie. Controleer met `python scripts/check_sponsor_admin.py` na auth-/overzichtswijzigingen.
- De bedragen in Sponsorlijst.xlsx gelden per groep tot het volgende bedrag (door opdrachtgever bevestigd op 14 september 2026). Bewaar € 1.500 en € 350 als eigen bijdragen; N.N. blijft verborgen. Bedragen en bronnotities blijven privé: importbestand alleen in genegeerd `work/` of `.deploy/`, nooit in Git of publieke HTML/API. Publieke namen en originele bedrijfslogo's mogen in de website. Huverba heet Huverba B.V.
- `dist/index.php` vult uitsluitend de twee gemarkeerde sponsorblokken in de statische `index.html` met zichtbare profielen van de actieve editie. Daardoor zijn namen crawlbaar en beheerwijzigingen direct zichtbaar. De publicatie vergelijkt alle overige HTML exact met de commit. GitHub Pages sluit PHP uit en haalt dezelfde publieke blokken op via `api/partners.php`. Uploadlogo's blijven privé en worden alleen voor een zichtbaar profiel als verkleinde WebP aangeboden.
- De strook onder de hero is een slider waarin ALLE zichtbare sponsors van de actieve editie rouleren, ongeacht pakket of bijdrage (expliciete correctie 15 september 2026). Toon vier tegelijk op desktop en twee op mobiel, met vorige/volgende, pauzeren en het totale aantal. Controleer een volledige cyclus inclusief de laatste sponsors; alleen de eerste vier testen is onvoldoende. Respecteer minder beweging en pauzeer buiten beeld, bij focus/aanwijzen en in een verborgen tabblad. Het volledige sponsoroverzicht eronder blijft direct uitgeklapt.
- Nieuwe bevestigde sponsors die door onbereikbare hosting nog niet in het beheer kunnen worden opgeslagen, staan privé in `.deploy/pending-sponsors/`. Controleer die map bij de volgende live-oplevering: sla iedere toevoeging afzonderlijk op via het bestaande sponsorbeheer, controleer eerst op dezelfde bedrijfsnaam/website en editie, lees het opgeslagen profiel en de publieke vermelding terug en archiveer daarna pas het lokale wachtende bestand. Publicatie van Git-bestanden alleen voegt geen databaseprofiel toe. Geen sponsoraanvraag of mail aanmaken voor deze handmatige toevoegingen. De lokale preview neemt wachtende toevoegingen alvast mee; dit bewijst geen live registratie.

- SRV01-route voor sponsorbeheer: zie `deploy/README.md` en `deploy/srv01/`.
  Op 29 september 2026 zijn de vijf sponsors De Bruin Betonwerken, Arends
  Natuurlijk, Van Dijk Metaaldesign (Folkert van Dijk), Van Dam Wonen en Slapen
  en Heeren van Opheusden via SRV01 opgeslagen en live teruggelezen. De vijf
  oudere pending-profielen zijn behouden. DNS op SRV01 liep vast; de binnen het
  verzoek gebruikte, opnieuw bevestigde hosting-IP-resolutie werkte met normale
  TLS-controle. De tijdelijke route is daarna gesloten. Heropen geen afgeronde
  incidentroute en stel normale codepublicatie niet gelijk aan profielopslag.

- Bij niet-bereikbare hosting vanaf de pc: gebruik de op 1 oktober 2026 bewezen SRV01 + DirectAdmin-route uit deploy/DIRECTADMIN-SRV01.md. De bestaande .deploy/ftp-login.dpapi werkt ook voor DirectAdmin. De gebruiker keurde deze bestaande HTTP-route expliciet goed en vroeg hergebruik vast te leggen; stel dezelfde routevraag niet telkens opnieuw. Gebruik path= voor lezen, multipart voor upload, private geverifieerde backups, bronhashconflictdetectie en verse HTTPS-eindcontrole. Beperk publicatie tot de gevraagde websitebestanden, sluit tijdelijke helpers, geen database/mail/config-mutaties. De oorspronkelijke 29-september-route blijft gesloten.

- Sponsoropdracht Foto 1 van 12 oktober is op 14 oktober 2026 volledig live
  afgerond: 16 toevoegingen en behoud van Combinatie Mauritz, 68 opgeslagen
  profielen en 67 zichtbaar. Village Collection was al opgeslagen en is niet
  herhaald. Alle negen wachtende dossiers zijn na teruglezen gearchiveerd;
  `.deploy/pending-sponsors/` is leeg. Zie `deploy/srv01/20261012/README.md` en
  de private eindbewijzen in `.deploy/sponsor-completion-warp-20261014/`.
  De oude SRV01-route blijft gesloten. Behoud de naam/website/editie-dubbelcontrole
  en sla een ontvangst direct op vóór volgende leesverzoeken. Geen nieuwe
  aanvraag of mail voor handmatige toevoegingen.

- B&P-logo is op 14 oktober 2026 live opgeslagen op het bestaande profiel
  `excel-2026-11`, revision 2, en gecontroleerd op desktop/mobiel. Geen duplicaat
  of mail; alle andere profielvelden bleven gelijk. Zie
  `deploy/srv01/20261014/README.md` voor bron en bewijs. De eerdere melding
  "nog niet geüpload" is historisch; lees het actuele profiel vóór iedere wijziging.
- Cloudflare WARP is op 26 oktober 2026 opnieuw geïnstalleerd. De gebruiker wil
  de installatie en apparaatregistratie nu uitdrukkelijk BEWAREN voor hergebruik;
  dit vervangt de tijdelijke-installatiegrens van 14 oktober. Hergebruik de
  bestaande registratie, geen `registration new` of herinstallatie als standaard.
  Later die dag vroeg de gebruiker de IJsbaan standaard via Cloudflare te openen.
  Op deze pc staat daarom een per-gebruiker PAC-regel: uitsluitend
  `ijsbaannederbetuwe.nl`, `www.ijsbaannederbetuwe.nl`,
  `treecentreopheusden.nl` en `www.treecentreopheusden.nl` via de lokale WARP-proxy
  `127.0.0.1:40000`, met gewone TLS-controle; alle andere hosts DIRECT. Gebruik
  HTTP CONNECT (`PROXY`) voor de browserregel; SOCKS5 werkte in Chrome, maar
  de ingebouwde browser werkte pas na omschakeling naar HTTP CONNECT.
  `deploy/windows/ijsbaan_route.py` biedt status/install/restore en start bij
  aanmelden via HKCU Run `IJsbaanDomainRoute`. De PAC-helper luistert uitsluitend
  op `127.0.0.1:40001`. Behoud `WarpProxy` en `Packet Tunnel false`; WARP nu NIET
  meer standaard uitschakelen na een taak. Geen volledige pc-tunnel, nieuwe
  registratie of ongevraagde uitbreiding naar andere domeinen. Tree Centre is
  op aansluitend gebruikersverzoek toegevoegd na dezelfde directe time-out en
  een aanvankelijk geslaagde WARP-controle. Let op: vervolgcontroles voor Tree
  Centre bleven ook via WARP steken vóór TLS (CONNECT-time-out); de gewone
  browser is hiervoor nog NIET werkend bewezen. IJsbaan bleef wel werken.
  PAC-URLs bevatten nu een inhoudshash zodat een gewijzigde domeinlijst niet
  in de browsercache blijft hangen. Werkwijze, beperking en herstel:
  `deploy/WARP-HERGEBRUIK.md`.
  Bestaande DPAPI-credentials blijven lokaal. Maak geen tijdelijke serverhelpers
  voor dezelfde netwerkfout en heropen geen gesloten incidentroute.
- Windkracht 10 Producties is op 26 oktober 2026 live toegevoegd vanuit de
  bestaande aanvraag: profiel `sp-bf6bcfbcbddb373725eeba82`, revision 1, logo en
  website van 123ledschermhuren.nl. 69 opgeslagen profielen, 68 zichtbaar.
  Beide publieke sponsorblokken, desktop/mobiel en volledige carrouselcyclus zijn
  gecontroleerd; overige sponsors en aanvraag/mailtellers zijn behouden. Zie
  `deploy/WARP-HERGEBRUIK.md`; niet nogmaals toevoegen.

- BeaupainFood en PizzAmore zijn op 1 november 2026 live toegevoegd met de
  originele aangeleverde logo's: `sp-2eb5fc22c91fd72b6d8a9a7c` en
  `sp-d5e54827931e4900400850a6`, beide revision 1. 73 profielen, 72 zichtbaar.
  Beide publieke sponsorblokken en opgeslagen logo's zijn teruggelezen;
  overige sponsors en aanvraag/mailtellers bleven gelijk. Browsercontrole
  was geblokkeerd door vergrendeld Windows. Niet opnieuw toevoegen.
  Zie `deploy/LOGOS-BEAUPAIN-PIZZAMORE-20261101.md` voor bron en bewijs.

- Op verzoek van 12 november 2026: de dagmelding boven de hero blijft verborgen
  tot 11 december en buiten het bekende rooster. Deel de bronlogica met de tabel
  via `opening-hours.js`; gebruik de Nederlandse kalenderdag. Steven Beaupain
  & Sanne Slootweg uit Kesteren krijgen een aparte cateringvermelding met het
  bestaande BeaupainFood-logo (laatste naam/plaatscorrectie 12 november 2026).
- HKV Ochten is op 12 november live toegevoegd als sponsor van de boarding:
  `sp-b465c049bf3ea84b079f67e2`, revision 1, https://www.hkvochten.nl/.
  74 profielen, 73 zichtbaar; overige profielen en aanvraag/mailtellers behouden.
  Niet opnieuw toevoegen. Bron en bewijs: `deploy/BEZOEKERSINFORMATIE-20261112.md`.
