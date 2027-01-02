// Eén centrale plek voor de actieve editie en toekomstige locaties.
window.IJSBAAN = {
  // Profielen en archief horen bij Opheusden. Nieuwe aanvragen gaan naar de volgende winter.
  activeEdition: 'opheusden-2026',
  applicationEdition: 'neder-betuwe-2027',
  editions: [
    {
      id: 'opheusden-2026',
      place: 'Opheusden',
      season: '2026 / 2027',
      start: '2026-12-11',
      end: '2027-01-02',
      openingHours: {
        status: 'confirmed',
        through: '2027-01-02',
        closedWeekdays: [0],
        closedDates: {
          '2026-12-25': 'Eerste kerstdag',
          '2026-12-26': 'Tweede kerstdag',
          '2027-01-01': 'Nieuwjaarsdag'
        },
        schoolStart: '2026-12-14',
        schoolEnd: '2026-12-18',
        schoolReservation: ['09:00', '15:00'],
        specialDates: {
          '2026-12-11': { times: ['19:00', '22:00'], note: 'Openingsavond · zonder entree' },
          '2026-12-24': { times: ['10:00', '16:00'] },
          '2026-12-31': { times: ['10:00', '16:00'], overnight: ['22:00', '02:00'], note: 'Oud en Nieuw' },
          '2027-01-02': { times: ['10:00', '14:00'] }
        },
        schoolDay: ['15:00', '20:00'],
        dayOff: ['10:00', '20:00']
      },
      location: 'Grasveld bij het gemeentehuis',
      streetAddress: 'Burgemeester Lodderstraat 20',
      postalCode: '4043 KM',
      status: 'past',
      sponsorForm: 'downloads/sponsorformulier-2026.pdf'
    },
    { id: 'neder-betuwe-2027', place: 'Neder-Betuwe', season: '2027 / 2028', start: null, end: null, location: null, status: 'next' }
  ],
  contact: { name: 'Ton Keuken', email: 'tonkeuken@gmail.com', phone: '0653638778' },
  // Alleen expliciet genoemde voordelen: hogere bedragen erven niet automatisch alle eerdere extra's.
  sponsorComparison: {
    rows: [
      { key: 'coins', label: 'Schaatsmunten', note: 'Om uit te delen', icon: 'ticket' },
      { key: 'privateEvening', label: 'Een eigen avond op het ijs', note: '20.00–22.00 uur¹', icon: 'users-round' },
      { key: 'boarding', label: 'Langs de ijsbaan', note: 'Vermelding op de boarding', icon: 'map-pin' },
      { key: 'fences', label: 'Op de afzethekken', note: 'Combinatie-sponsordoek', icon: 'plus' },
      { key: 'newspaper', label: 'In de krant', note: 'Naam of advertentie', icon: 'mail' },
      { key: 'social', label: 'Op sociale media', note: 'Aandacht voor jouw bedrijf', icon: 'heart' }
    ],
    packages: {
      250: { privateEvening: false, boarding: null, fences: false, newspaper: null, social: false },
      500: { privateEvening: true, boarding: null, fences: false, newspaper: null, social: false },
      750: { privateEvening: true, boarding: 'Combinatiedoek|Binnenzijde', fences: true, newspaper: null, social: true },
      1000: { privateEvening: true, boarding: 'Extra groot|Binnenzijde', fences: false, newspaper: 'Naamsvermelding', social: true },
      2500: { privateEvening: true, boarding: 'Extra groot|Binnenzijde', fences: false, newspaper: 'Advertentie', social: true },
      5000: { privateEvening: true, boarding: 'Eigen spandoek|Eén buitenzijde', fences: false, newspaper: 'Advertentie', social: true }
    }
  },
  sponsorPackages: {
    250: { coins: 60, benefits: ['60 schaatsmunten om uit te delen aan klanten, medewerkers, familie of kinderen.'] },
    500: { coins: 125, benefits: ['125 schaatsmunten.', 'De baan gratis afhuren van 20.00 tot 22.00 uur, op afspraak en bij beschikbaarheid.'] },
    750: { coins: 170, benefits: ['170 schaatsmunten.', 'Vermelding op het combinatie-sponsordoek aan de binnenkant van de boarding en op de afzethekken, plus sociale media.', 'De baan gratis afhuren van 20.00 tot 22.00 uur, op afspraak en bij beschikbaarheid.'] },
    1000: { coins: 215, benefits: ['215 schaatsmunten.', 'Naamsvermelding in de krant, extra grote vermelding op de binnenkant van de boarding en op sociale media.', 'De baan gratis afhuren van 20.00 tot 22.00 uur, op afspraak en bij beschikbaarheid.'] },
    2500: { coins: 520, benefits: ['520 schaatsmunten.', 'Advertentie in de krant, extra grote vermelding op de binnenkant van de boarding en op sociale media.', 'De baan gratis afhuren van 20.00 tot 22.00 uur, op afspraak en bij beschikbaarheid.'] },
    5000: { coins: null, benefits: ['Hoofdsponsor: vier pakketten in totaal.', 'Een spandoek op een buitenzijde van de boarding, een advertentie in de krant en aandacht op sociale media.', 'Verdere invulling in overleg met de organisatie.', 'De baan gratis afhuren van 20.00 tot 22.00 uur, op afspraak en bij beschikbaarheid.'] }
  }
};
