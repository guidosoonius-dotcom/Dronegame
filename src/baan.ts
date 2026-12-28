// Hoe een route in elkaar zit: een vloeiende lijn, een weg terug, halteplaatsen en drie opdrachten.
import { CatmullRomCurve3, Vector3 } from 'three';
import { PLAATS } from './plaats';
import type { Opdracht } from './spel/opdrachten';
import { tuning } from './tuning';

type Punt = [number, number, number];
export interface Baan<Id extends string = string> {
  id: Id; naam: string; wat: string;
  zwaar: string; // één woord over de route, of het niveau als de stad niveaus heeft
  niveau?: number; // plaats in PLAATS.niveaus
  piloot: { x: number; y: number; kijkt: number }; // vlak achter de startplek
  lijn: CatmullRomCurve3; lengte: number; terug: Vector3[]; // na de lijn vliegt de ronde langs `terug` weer naar de start
  start: { pos: Vector3; yaw: number };
  haltes: { naam: string; x: number; z: number }[]; // waar je onderweg langskomt; het spel noemt telkens het volgende punt
  klim: number; // zoveel meter mag een lichtje hoger hangen dan het vorige
  til: number; // zoveel hoger ligt het spoor vlak na de start
  zicht: number; // zo ver opzij krijgen gevels hun fijne werk, als deel van gewoon; langs een gracht zie je alleen de rijen aan het water
  gas: boolean; // te lang om in één accu op kruissnelheid rond te komen
  strak: boolean; // de lichtjes hangen precies op de lijn, zonder te zwaaien
  tussen: number; // zoveel meter tussen twee lichtjes; in krappe bochten hangen ze dichter op elkaar
  accu: number; // zoveel seconden kun je vliegen; een lange route krijgt een grotere accu mee
  opdrachten: Opdracht[];
}

const niveauNaam = (i: number) => { const n = PLAATS.niveaus[i]; return `${n.naam}, ${n.hoe}`; };
const naar3 = ([x, y, z]: Punt) => new Vector3(x, z, -y);
export function baan<Id extends string>(b: Pick<Baan<Id>, 'id' | 'naam' | 'wat' | 'piloot' | 'opdrachten'> & ({ zwaar: string; niveau?: undefined } | { zwaar?: undefined; niveau: number }) & { punten: Punt[]; terug?: Punt[]; haltes: [string, number, number][]; klim?: number; til?: number; zicht?: number; gas?: boolean; strak?: boolean; tussen?: number; accu?: number }): Baan<Id> {
  const lijn = new CatmullRomCurve3(b.punten.map(naar3), false, 'centripetal'); lijn.arcLengthDivisions = 600;
  const pos = lijn.getPointAt(0), t = lijn.getTangentAt(0);
  return { id: b.id, naam: b.naam, wat: b.wat, zwaar: b.zwaar ?? niveauNaam(b.niveau), niveau: b.niveau, piloot: b.piloot, opdrachten: b.opdrachten, lijn, lengte: lijn.getLength(), terug: (b.terug ?? []).map(naar3), start: { pos, yaw: Math.atan2(-t.x, -t.z) }, haltes: b.haltes.map(([naam, x, y]) => ({ naam, x, z: -y })), klim: b.klim ?? 2.6, til: b.til ?? 0, zicht: b.zicht ?? 1, gas: b.gas ?? false, strak: b.strak ?? false, tussen: b.tussen ?? tuning.lichtjes.afstand, accu: b.accu ?? tuning.take.duur };
}
