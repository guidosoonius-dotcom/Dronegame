// Wat per stad verschilt en nergens anders thuishoort: namen, teksten, en het stuk kaart met schaduw en spiegeling.
import { zeg } from './taal';

export const PLAATS = {
  naam: 'Gouda',
  /** Hoe de bomen in het gouden uur kleuren: tot het eerste getal goudgeel, daarna oranje, rood, net aan het verkleuren, en wat overblijft is nog groen. */
  herfst: [0.46, 0.68, 0.8, 0.94],
  /** Hoe vol de kleuren van de lucht zijn rond de zon; aan de andere kant is het 1,28. */
  zonkleur: 1.06,
  /** Voor de kamercodes: een code uit de ene stad opent nooit een race in de andere. Gouda heeft geen voorvoegsel. */
  kanaal: '',
  mis: zeg('Gouda laden is niet gelukt. Controleer je verbinding en open de pagina opnieuw.', 'Gouda didn\'t load. Check your connection and open the page again.'),
  deel: zeg('Race met me mee over Gouda in Rakelings.', 'Race me over Gouda in Rakelings.'),
  /** De routes zijn verdeeld in niveaus, van makkelijk naar moeilijk, met de namen van de Goudse gilden. Leeg: deze stad heeft ze niet. */
  niveaus: [{ naam: zeg('Leerling', 'Apprentice'), hoe: zeg('makkelijk', 'easy') }, { naam: zeg('Gezel', 'Journeyman'), hoe: zeg('gemiddeld', 'medium') }, { naam: zeg('Meester', 'Master'), hoe: zeg('moeilijk', 'hard') }] as { naam: string; hoe: string }[],
  /** Midden van de kaart van bovenaf, in meters oost en noord, en hoe ver hij reikt; ruim om alle routes heen. */
  regio: { x: 80, y: 6, half: 400 },
  /** Hier rakelings langs vliegen heet anders dan langs een muur. */
  toren: { naam: 'Toren van de Sint-Jan', straal: 16, hoog: 8, langs: zeg('langs de toren', 'past the tower') },
  /** Zo heet een smalle doorgang waar je punten voor krijgt. */
  smal: 'Steeg',
  /** Het startscherm: waar de camera staat en waar de rode lijn omheen draait (x, hoogte, z). */
  menu: { oog: [16, 41, 172] as [number, number, number], toren: [49.3, 38, 84.9] as [number, number, number], neus: 0.14, laag: 0.174, midden: 0.082, draai: 0, ver: 1 }, // laag en midden: hoe ver het begin en het midden van het rondje onder de blik van de camera liggen (tangens); draai: het rondje meegedraaid met de camera (graden); ver: hoeveel verder weg het laatste punt voor het rondje ligt
  /** Panden die op het beeld van het laadscherm te zien zijn, met hun plek erin. */
  teZien: { 'Toren van de Sint-Jan': [0.738, 0.632], 'Stadhuis': [0.541, 0.737] } as Record<string, [x: number, y: number]>,
};
