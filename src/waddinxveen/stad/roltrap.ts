// Hoe de twee roltrappen in de hal van het Gouweplein lopen: naast elkaar, de oostelijke omhoog en de westelijke omlaag. hal.ts bouwt ze, de shader (beeld/shaders/model.ts) laat de treden rijden, en aankleding.ts zet er mensen op.
// Alles in meters: z is naar het zuiden, x naar het oosten. Boven is het plein, op hoogte nul; beneden ligt de vloer DIEP lager.
import { DIEP } from './laagte';

/** `boven` en `voet`: waar de treden onder de vloer verdwijnen. `op` en `af`: het midden van de trap omhoog en van die omlaag. `half`: de halve breedte van een tree, `stap` hoe diep hij is. `snel`: meters per seconde. `hel`: hoe steil. `rond`: hoe ruim de baan aan de uiteinden afbuigt. `dik`: de vloer ligt net boven de grond. */
export const ROL = { boven: 242, voet: 250, op: -365.05, af: -366.6, half: 0.5, stap: 0.4, snel: 0.5, hel: Math.tan(Math.PI / 6), rond: 0.4, dik: 0.02 } as const;
const PLAT = (ROL.voet - ROL.boven - DIEP / ROL.hel) / 2;
/** Tussen deze twee punten loopt de trap schuin. */
export const KNIK = [ROL.boven + PLAT, ROL.voet - PLAT] as const;
const knik = (t: number) => (t < -ROL.rond ? 0 : t > ROL.rond ? t : (t + ROL.rond) ** 2 / (4 * ROL.rond));
/** Hoe hoog de baan op plek `z` ligt. */
export const rolHoogte = (z: number) => ROL.dik - ROL.hel * (knik(z - KNIK[0]) - knik(z - KNIK[1]));
/** Zoveel zijn de treden nu opgeschoven. Na een hele tree is het beeld weer hetzelfde. */
export const schuif = (tijd: number) => (tijd * ROL.snel) % ROL.stap;
/** De hoogte van de tree waar iemand op plek `z` op staat. */
export function treeHoogte(z: number, tijd: number, omhoog: boolean): number { const d = omhoog ? -schuif(tijd) : schuif(tijd), i = Math.floor((z - d - ROL.boven) / ROL.stap); return rolHoogte(ROL.boven + (i + 0.5) * ROL.stap + d); }

const f = (v: number) => v.toFixed(5);
/** Hetzelfde voor de shader. Elk hoekpunt van een tree weet waar het midden van zijn tree ligt (rood) en welke kant hij op gaat (groen). */
export const rolGlsl = `float rolKnik(float t){ return t<-${f(ROL.rond)}?0.:t>${f(ROL.rond)}?t:(t+${f(ROL.rond)})*(t+${f(ROL.rond)})*${f(1 / (4 * ROL.rond))}; }
float rolHoogte(float z){ return -${f(ROL.hel)}*(rolKnik(z-${f(KNIK[0])})-rolKnik(z-${f(KNIK[1])})); }
vec3 rolTree(vec3 p, vec2 k){ float d=fract(uTijd*${f(ROL.snel / ROL.stap)})*${f(ROL.stap)}*(k.y>.5?-1.:1.), m=p.z-(k.x-.5)*${f(ROL.stap)}; return p+vec3(0.,rolHoogte(m+d)-rolHoogte(m),d); }`;

// --- wie erop staat ---
type Knoop = [x: number, z: number];
/** Het rondje dat de bezoekers lopen: van het parkeerterrein naar binnen, de roltrap op, een stuk de hal in, en over de andere trap weer terug. */
const BUITEN: Knoop[] = [[ROL.af, ROL.voet], [ROL.af, ROL.voet + 1.1], [-367, 252.8], [-367.5, 254.8], [-367.6, 256.6], [-367.6, 259], [-367.4, 259.7], [-366.95, 260], [-366.5, 259.7], [-366.3, 259], [-366.25, 256.6], [-366, 254.6], [-365.4, 252.6], [ROL.op, ROL.voet + 1.1], [ROL.op, ROL.voet]];
const BINNEN: Knoop[] = [[ROL.op, ROL.boven], [ROL.op, ROL.boven - 1.2], [-365.2, 236], [-365.4, 229], [-365.8, 224.6], [-366.8, 222.6], [-367.9, 224.4], [-367.8, 229], [-367.1, 236], [ROL.af, ROL.boven - 1.2], [ROL.af, ROL.boven]];
const LOOP = 1.1; // zo snel lopen ze
interface Moment { t: number; x: number; z: number; weg: number; op: -1 | 0 | 1 }
const MOMENT: Moment[] = [];
{
  let t = 0, weg = 0; const loop = (l: Knoop[]) => l.forEach(([x, z], i) => { if (i) { const d = Math.hypot(x - l[i - 1][0], z - l[i - 1][1]); t += d / LOOP; weg += d; } MOMENT.push({ t, x, z, weg, op: 0 }); }), rijd = (op: -1 | 1) => { MOMENT[MOMENT.length - 1].op = op; t += (ROL.voet - ROL.boven) / ROL.snel; };
  loop(BUITEN); rijd(1); loop(BINNEN); rijd(-1); MOMENT.push({ ...MOMENT[0], t, weg });
}
/** Zo lang duurt een rondje. */
export const RONDJE = MOMENT[MOMENT.length - 1].t;
const zoek = (t: number) => { let i = 0; while (i < MOMENT.length - 2 && MOMENT[i + 1].t <= t) i++; return i; };
const plaats = (t: number): Knoop => { t = ((t % RONDJE) + RONDJE) % RONDJE; const i = zoek(t), a = MOMENT[i], b = MOMENT[i + 1], u = (t - a.t) / (b.t - a.t || 1); return [a.x + (b.x - a.x) * u, a.z + (b.z - a.z) * u]; };
/** Staat dit bij iemands afstand, dan loopt hij geen heen en weer maar dit rondje; wat erbij opgeteld is, is zijn plek erin. */
export const RIJDER = 1000;
/** Waar iemand na `t` seconden op zijn rondje is, en hoe hij erbij staat. `weg`: zoveel meter heeft hij zelf gelopen. `stil`: 1 als hij op de trap staat, onderweg daartussenin. */
export function opRondje(t: number, tijd: number): { x: number; h: number; z: number; w: number; weg: number; stil: number } {
  const u = ((t % RONDJE) + RONDJE) % RONDJE, i = zoek(u), a = MOMENT[i], b = MOMENT[i + 1], [x, z] = plaats(u), [x0, z0] = plaats(u - 0.45), [x1, z1] = plaats(u + 0.45), rijdt = a.op !== 0, k = (u - a.t) / (b.t - a.t || 1);
  const h = rijdt ? treeHoogte(z, tijd, a.op > 0) : z > ROL.voet - 0.01 && z < 257 ? ROL.dik - DIEP : z >= 257 ? -DIEP : ROL.dik, in_ = Math.min(1, (u - a.t) / 0.5), uit = Math.min(1, (b.t - u) / 0.5);
  return { x, h, z, w: rijdt ? (a.op > 0 ? Math.PI : 0) : Math.atan2(x1 - x0, z1 - z0), weg: Math.floor(t / RONDJE) * MOMENT[MOMENT.length - 1].weg + a.weg + (rijdt ? 0 : (b.weg - a.weg) * k), stil: rijdt ? Math.min(in_, uit) : 0 };
}
