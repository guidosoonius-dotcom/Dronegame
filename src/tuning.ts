// Alle speelwaarden op één plek (hoofdstuk 5 en 6 van docs/gdd.md). Meters, seconden, radialen.
const graden = Math.PI / 180;

export const tuning = {
  vlucht: {
    kruis: 12,
    top: 20,
    traag: 6,
    draai: 110 * graden, // per seconde bij volle uitslag
    remBocht: 0.45, // zoveel krapper wordt een bocht met de rem erop
    klim: 7.5,
    grip: 4.2, // hoe snel de vlucht de neus volgt
    straal: 0.25,
    botsing: 0.55, // aandeel van de vaart recht op de muur waarboven het een crash is
    vloer: 0.55,
    plafond: 58,
    bereik: 330, // straal van het speelveld
  },
  // Hulp in de stand Toerist
  toerist: {
    duw: 1.5, // vanaf deze afstand duwt een muur zacht terug
    duwKracht: 18,
    kijk: 9, // zo ver kijkt de hulp schuin vooruit
    kijkHoek: 0.42,
    stuur: 0.9, // sterkte van het wegsturen, radialen per seconde
    remAfstand: 12,
    remMin: 0.35,
  },
  kantel: {
    bocht: 30, // graden voor volle uitslag
    hoogte: 20,
    dodeZoneBocht: 2,
    macht: 1.25, // boven 1 stuurt het rond het midden rustiger
    dodeZoneHoogte: 2.5,
    vlot: 28, // volgsnelheid per seconde; 28 is ongeveer 36 ms
    gevoeligheid: { rustig: 1.3, normaal: 1, scherp: 0.75 },
  },
  duim: { straal: 58, macht: 1.35, vlot: 11 },
  toets: { vlot: 8 },
  camera: { rol: 30 * graden, neus: 20 * graden, hoek: 100, hoekSnel: 112, hoekRustig: 82 },
  ritme: { hz: 120, maxStappen: 14, klap: 0.85, aanloop: 1.1, stil: 0.6 },
  // Een slinger lichtjes langs route 1. Hij zwaait heen en weer, dus zonder sturen pak je er weinig.
  lichtjes: { afstand: 12, eerste: 20, straal: 2.5, opzij: 2.8, golfOpzij: 66, fase: 0.1, omhoog: 1, golfOmhoog: 46, vrij: 2.6, lijnVrij: 2, klim: 2.6 },
  // 75 seconden, dan is de zon onder en staat de politie naast je. Lastigvallen en hangen laten de klok harder lopen.
  take: { duur: 75, terug: 3, kansen: 3, mens: 2.6, mensHoogte: 4.2, haast: 1.2, steeg: 6, steegLengte: 5, kruin: 50, keur: 20, klappers: [300, 1200, 2800, 5200, 8500] },
  race: { poort: 40, smal: 1.2, breed: 2.6, mis: 16, straf: 2, botsing: 1, tegen: [{ naam: 'Stagiair', deel: 1.12 }, { naam: 'Je eigen take', deel: 1 }, { naam: 'Piloot', deel: 0.89 }, { naam: 'Meester', deel: 0.78 }] },
  proef: { doel: 20, lichtjes: 8, pogingen: 3, testers: 5, nodig: 4 },
} as const;

export type Gevoeligheid = keyof typeof tuning.kantel.gevoeligheid;
