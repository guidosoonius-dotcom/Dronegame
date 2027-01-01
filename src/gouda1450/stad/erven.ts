// De achterkant van de stad: wat de mensen van 1450 achter hun huis hadden hangen, staan en weggooien. Hier duikt de route tussen de huizen door.
// Mestkuilen, hekjes van vlechtwerk en kuilen met leersnippers zijn echt in Gouda opgegraven (Bronnenboek, 'Uit de Goudse bodem'); op welk erf ze lagen is eigen keuze.
import { MAT, type Kleur } from '../../stad/bouwer';
import { dobbel, H, HOUT, nrVan, tint, ZIE, type Werk } from './hout';

/** Waslijnen hoog over je baan: het midden (oost en noord), de richting van de lijn, de halve breedte en hoe hoog het touw hangt. Je vliegt er precies onderdoor. */
export const WASLIJNEN: { x: number; y: number; a: number; b: number; h: number }[] = [
  { x: 106.5, y: -299.4, a: 1.08, b: 5.2, h: 6.3 }, { x: 95.2, y: -289.3, a: 0.66, b: 5.4, h: 6.1 }, { x: 79.2, y: -257.1, a: 0.46, b: 4.9, h: 6.2 }, { x: 72.2, y: -244.8, a: 0.55, b: 4.6, h: 6.4 },
];
/** Verwassen linnen: nooit helemaal wit, met vlekken die er niet meer uit gaan. */
const GOED: Kleur[] = [[214, 204, 178], [196, 184, 156], [204, 196, 176], [124, 130, 142], [146, 92, 72], [172, 154, 120], [186, 172, 148]];
export function bouwErven(w: Werk) {
  const t = w.vast, v = w.vorm; WASLIJNEN.forEach(({ x, y, a, b, h }, n) => {
    const r = dobbel(880 + n), door = (q: number) => h - 0.34 * (1 - (q / b) ** 2); t.langs(x, y, 0, a); v.langs(x, y, 0, a); v.nr = nrVan(ZIE.hout);
    for (const s of [-1, 1]) { t.verf(tint(HOUT[1], 0.72), H.balk).balk([s * b, 0, 0], [s * (b + 0.12), h + 0.25, 0], 0.15).balk([s * (b + 0.06), h * 0.62, 0], [s * (b + 1.5), 0, 0.1], 0.08); v.blok(s * b - 0.1, 0, -0.1, s * b + 0.16, h + 0.2, 0.1, 'o'); }
    t.verf([128, 106, 76], 0); for (let i = 0; i < 8; i++) { const p = -b + (i / 4) * b, q = p + b / 4; t.staaf([p, door(p), 0], [q, door(q), 0], 0.016, 3); }
    let p = -b + 0.5; while (p < b - 0.7) { // lakens in het midden kort, aan de kanten lang: zo blijft er een poortje open
      const breed = Math.min(b - 0.3 - p, 0.6 + 1.0 * r()), m = p + breed / 2, lang = (Math.abs(m) < 2.1 ? 0.9 : 1.9) + 0.5 * r(), k = tint(GOED[Math.floor(r() * GOED.length)], 0.92 + 0.12 * r()), top = door(m) - 0.02, N = Math.max(1, Math.round(breed / 0.45)); t.verf(k, MAT.doek);
      for (let i = 0; i < N; i++) { const c = p + (i / N) * breed, d = p + ((i + 1) / N) * breed, z = (q: number) => 0.09 * Math.sin(q * 5.3 + n), o = top - lang; t.vlak([c, o, z(c)], [d, o, z(d)], [d, top, 0.01], [c, top, 0.01]).vlak([d, o, z(d) - 0.02], [c, o, z(c) - 0.02], [c, top, -0.01], [d, top, -0.01]); }
      p += breed + 0.12 + 0.3 * r();
    }
  });
}
