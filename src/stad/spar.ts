// Kerstgroen van echte sparrentakken: elke tak is een uitgeknipte foto op een vlak dat aan de punt een beetje doorbuigt. De foto's staan onder in data/tak_kaal.webp.
// Hiervan zijn de grote boom op de Markt, de boompjes bij de winkels, de kransen, en de slingers over straat en langs het water.
import { Matrix4, Vector3 } from 'three';
import { Bouwer, MAT, type Kleur } from './bouwer';
import { bal, lampje, ster } from './lichtjes';

type P = [number, number, number];
const v = (x: number, y: number, z: number) => new Vector3(x, y, z), OP = v(0, 1, 0);

/** Eén tak. `van` is de steel, `uit` de richting, `boven` de kant waar het licht vandaan komt. `diep` loopt van de steel naar de punt: 0 is diep in de boom, 1 aan de buitenkant. `knik`: hoeveel de punt omhoog (+) of omlaag buigt. */
export function sparTak(b: Bouwer, van: Vector3, uit: Vector3, boven: Vector3, lang: number, breed: number, soort: number, diep: [number, number] = [0.5, 1], knik = 0, om?: Vector3) {
  const d = uit.clone().normalize(), zij = new Vector3().crossVectors(d, boven).normalize(), n = om ?? new Vector3().crossVectors(zij, d), stuk = knik ? 2 : 1, rij: Vector3[] = [van.clone()];
  for (let i = 1; i <= stuk; i++) rij.push(rij[i - 1].clone().addScaledVector(d.clone().addScaledVector(OP, i === 2 ? knik : 0).normalize(), lang / stuk));
  const punt = (i: number, k: number): P => rij[i].clone().addScaledVector(zij, (k * breed) / 2).toArray() as P, licht = (k: number): P => n.clone().multiplyScalar(0.8).addScaledVector(zij, k * 0.5).addScaledVector(d, 0.3).normalize().toArray() as P;
  const kleur = (i: number, k: number): Kleur => [255 * (soort * 0.5 + (0.5 + k * 0.5) * 0.5), 255 * (1 - i / stuk), 255 * (diep[0] + (diep[1] - diep[0]) * (i / stuk))].map(Math.round) as unknown as Kleur;
  b.mat = MAT.tak; for (let i = 0; i < stuk; i++) b.drie(punt(i, -1), punt(i, 1), punt(i + 1, 1), [licht(-1), licht(1), licht(1)], [kleur(i, -1), kleur(i, 1), kleur(i + 1, 1)]).drie(punt(i, -1), punt(i + 1, 1), punt(i + 1, -1), [licht(-1), licht(1), licht(-1)], [kleur(i, -1), kleur(i + 1, 1), kleur(i + 1, -1)]);
}

export interface Boom { hoog: number; voet: number; straal: number; tak: [onder: number, boven: number]; dicht: number; zaad: number; knik: number; diep?: [number, number] }
/** Kransen van takken langs een kegel: onder lang en breed, naar boven steeds korter. Geeft per hoogte de straal terug, om er iets in te hangen. */
export function sparBoom(b: Bouwer, m: Boom) {
  let z = m.zaad; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647, straal = (y: number) => Math.max(0.04, m.straal * (1 - (y - m.voet) / (m.hoog - m.voet)));
  for (let y = m.voet, i = 0; y < m.hoog - m.tak[1] * 0.25; i++) {
    const t = (y - m.voet) / (m.hoog - m.voet), lang = m.tak[0] + (m.tak[1] - m.tak[0]) * t, r = straal(y), n = Math.max(4, Math.ceil(((r * 2 * Math.PI) / (lang * 0.5)) * m.dicht));
    for (let j = 0; j < n; j++) {
      const h = ((j + (i % 2) * 0.5 + (rnd() - 0.5) * 0.7) / n) * Math.PI * 2, l = lang * (0.86 + 0.3 * rnd()), hel = -0.62 + 0.75 * t + (rnd() - 0.5) * 0.45, d = v(Math.cos(h) * Math.cos(hel), Math.sin(hel), Math.sin(h) * Math.cos(hel)), rol = (rnd() - 0.5) * 1.3, start = Math.max(0.02, r - l * 0.74 * Math.cos(hel));
      const boven = OP.clone().applyAxisAngle(d, rol), van = v(Math.cos(h) * start, y + lang * 0.30 + (rnd() - 0.5) * lang * 0.3, Math.sin(h) * start); sparTak(b, van, d, boven, l, l * (0.92 + 0.2 * rnd()), rnd() < 0.55 ? 1 : 0, m.diep ?? [0.12, 0.86 + 0.14 * rnd()], m.knik * (0.6 + 0.8 * rnd()), v(Math.cos(h) * 0.8, 0.6, Math.sin(h) * 0.8));
    }
    y += lang * (0.36 - 0.08 * t);
  }
  sparTak(b, v(0, m.hoog - m.tak[1] * 0.95, 0), OP, v(1, 0, 0), m.tak[1], m.tak[1] * 0.7, 1); sparTak(b, v(0, m.hoog - m.tak[1] * 0.95, 0), OP, v(0, 0, 1), m.tak[1], m.tak[1] * 0.7, 1); return straal;
}

/** De grote kerstboom: 15,5 meter hoog, met 420 lampjes, ballen en een ster. */
export function groteBoom(): Bouwer {
  const b = new Bouwer(), hoog = 15.5; let z = 5; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647;
  b.verf([84, 66, 52], MAT.mat).ring(0, 0, 0.34, 0.24, 0, 3, 8, 0.5, true).verf([20, 32, 22], MAT.den).ring(0, 0, 1.9, 0.08, 2.4, hoog - 1.2, 9); // de donkere kern houdt de boom dicht
  sparBoom(b, { hoog: hoog - 1, voet: 1.5, straal: 2.9, tak: [2.3, 1], dicht: 0.62, zaad: 71, knik: 0.1, diep: [0.05, 0.42] });
  const straal = sparBoom(b, { hoog, voet: 1.1, straal: 3.95, tak: [2.05, 0.8], dicht: 0.92, zaad: 17, knik: 0.42 });
  for (let i = 0; i < 420; i++) { const y = 1.2 + 14 * (1 - Math.pow(1 - (i + 0.5) / 420, 0.58)), h = i * 2.39996 + rnd() * 0.5, r = straal(y) * (0.93 + 0.1 * rnd()) + 0.06; lampje(b, Math.cos(h) * r, y + 0.12, Math.sin(h) * r, 0.045); }
  const op: P[] = []; for (let keer = 0; keer < 900 && op.length < 74; keer++) { const y = 1.5 + 12.2 * (1 - Math.sqrt(1 - rnd())), h = rnd() * 6.2832, r = straal(y) * 0.97 + 0.1, p: P = [Math.cos(h) * r, y, Math.sin(h) * r]; if (op.some(q => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < 1.05)) continue; op.push(p); bal(b, ...p, 0.12 + 0.07 * rnd() * (1 - y / 18), [0, 1, 0, 2, 3, 1][op.length % 6]); }
  ster(b, [0, hoog + 0.55, 0], 0.78, true); return b;
}

/** Een boompje van bijna twee meter in een houten kuip, met lampjes. */
export function kleineBoom(): Bouwer {
  const b = new Bouwer(); b.verf([122, 84, 54]).ring(0, 0, 0.19, 0.24, 0, 0.34, 9).verf([60, 60, 62], MAT.glans).ring(0, 0, 0.235, 0.24, 0.22, 0.26, 9).verf([236, 240, 248]).schijf(0, 0.32, 0, 0.22, 9).verf([84, 66, 52]).ring(0, 0, 0.03, 0.03, 0.3, 0.7, 5);
  const straal = sparBoom(b, { hoog: 1.92, voet: 0.42, straal: 0.5, tak: [0.46, 0.26], dicht: 0.6, zaad: 41, knik: 0 });
  for (let i = 0; i < 30; i++) { const y = 0.5 + 1.3 * (1 - Math.pow(1 - (i + 0.5) / 30, 0.6)), a = i * 2.4, r = straal(y) * 0.98 + 0.02; lampje(b, Math.cos(a) * r, y + 0.03, Math.sin(a) * r, 0.018); }
  for (let i = 0; i < 7; i++) { const y = 0.62 + i * 0.14, a = i * 2.1 + 0.6, r = straal(y) * 0.95 + 0.03; bal(b, Math.cos(a) * r, y, Math.sin(a) * r, 0.04, i % 2 ? 1 : 0); } ster(b, [0, 1.99, 0], 0.12, true); return b;
}

/** Zes gekapte bomen die schuin tegen een rek staan, drie aan elke kant. `basis` zet het rek op zijn plek. */
export function gekapt(b: Bouwer, basis: Matrix4) {
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { b.matrix(basis.clone().multiply(new Matrix4().makeRotationX(-s * (0.40 + 0.05 * i)).setPosition(-1.05 + i * 1.02 + s * 0.12, 0.06, s * 1.02))); sparBoom(b, { hoog: 1.78 - 0.08 * ((i + s + 3) % 3), voet: 0.3, straal: 0.44, tak: [0.44, 0.25], dicht: 0.6, zaad: 7 + i * 5 + s, knik: 0 }); b.verf([118, 88, 60]).ring(0, 0, 0.035, 0.03, 0, 0.45, 5); }
  b.zet();
}

/** Een krans aan een lantaarnpaal, voor en achter, met lampjes en een rode strik. */
export function kransen(hoogte: number): Bouwer {
  const b = new Bouwer(); let z = 3; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, c = v(Math.cos(a) * 0.24, hoogte + Math.sin(a) * 0.24, s * 0.13), d = v(-Math.sin(a) + Math.cos(a) * (i % 2 ? 0.42 : -0.12), Math.cos(a) + Math.sin(a) * (i % 2 ? 0.42 : -0.12), s * 0.12 * rnd()); sparTak(b, c, d, v(0, 0, s), 0.31, 0.25, i % 3 ? 0 : 1, [0.55, 1], 0, v(Math.cos(a) * 0.4, 0.4 + Math.sin(a) * 0.4, s * 0.8)); }
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.3; lampje(b, Math.cos(a) * 0.28, hoogte + Math.sin(a) * 0.28, s * 0.2, 0.024); }
    b.verf([176, 26, 34], MAT.doek); for (const t of [-1, 1]) { const p = (x: number, y: number): P => [x * t, hoogte - 0.27 + y, s * 0.21]; b.vlak(p(0, 0.02), p(0.15, 0.09), p(0.17, -0.05), p(0, -0.02)).vlak(p(0.01, 0), p(0.06, 0), p(0.12, -0.24), p(0.05, -0.22)); }
  } return b;
}

/** Een slinger langs een lijn: takken om en om naar links en rechts, met lampjes ertussen. */
export function slingerLangs(b: Bouwer, lijn: (s: number) => P, lang: number, dik: number, lampen: number, r: number, zaad = 9) {
  let z = zaad; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647, n = Math.max(3, Math.round(lang / (dik * 0.5)));
  for (let i = 0; i < n; i++) { // om en om heen en terug, zodat er nergens een steel te zien is
    const heen = i % 2 === 0, a = v(...lijn(heen ? i / n : Math.min(1, (i + 1.4) / n))), e = v(...lijn(heen ? Math.min(1, (i + 1.4) / n) : i / n)), d = e.sub(a).normalize(), zij = v(-d.z, 0, d.x), hoek = (i % 3) * 1.05 + rnd() * 0.5 - 0.25, boven = OP.clone().multiplyScalar(Math.cos(hoek)).addScaledVector(zij, Math.sin(hoek));
    d.addScaledVector(OP, (rnd() - 0.6) * 0.34).addScaledVector(zij, (rnd() - 0.5) * 0.34); sparTak(b, a, d, boven, dik * (1.5 + 0.3 * rnd()), dik * 0.95, rnd() < 0.3 ? 1 : 0, [0.7, 1], 0, v(zij.x * 0.35 * (heen ? 1 : -1), 0.8, zij.z * 0.35 * (heen ? 1 : -1)));
  }
  for (let i = 1; i < lampen; i++) { const [x, y, w] = lijn(i / lampen); lampje(b, x, y - dik * 0.22 - r, w + (i % 2 ? 0.05 : -0.05), r); }
}
