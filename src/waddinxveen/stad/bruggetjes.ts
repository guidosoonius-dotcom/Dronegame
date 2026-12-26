// De bruggetjes van Waddinxveen: honderdnegentig stuks, van een plank over de achtersloot tot een oprit met een wit hek. Plek, richting en maat komen uit de BGT; hoe ze eruitzien wisselt per brug.
import { MAT, type Bouwer, type Kleur } from '../../stad/bouwer';
import type { P } from '../../stad/gevelhulp';
import lijst from './data/bruggetjes.json';
import { WEG } from './steen';

export interface Brugje { x: number; y: number; hoek: number; lang: number; breed: number; nr: number }
export const BRUGGETJES: Brugje[] = (lijst as number[][]).map(([x, y, h, l, b], nr) => ({ x: x / 40, y: y / 40, hoek: h / 400, lang: l / 40, breed: b / 40, nr }));
const kans = (nr: number, k: number) => { const v = Math.sin(nr * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const WIT: Kleur = [226, 226, 218], BRUIN: Kleur = [112, 82, 58], GRIJS: Kleur = [128, 122, 110], GROEN: Kleur = [38, 74, 56], ZWART: Kleur = [44, 46, 48], BETON: Kleur = [168, 164, 154], STEEN: Kleur = [146, 92, 70];

/** Een recht hek op het dek: palen met twee of drie regels, of een andreaskruis per vak. `op(u)` is de hoogte van het dek. */
function hek(k: Bouwer, l: number, z: number, op: (u: number) => number, kleur: Kleur, soort: number, hoog = 0.95) {
  const n = Math.max(2, Math.round((2 * l) / 1.5)), u = (i: number) => -l + (2 * l * i) / n, dik = soort === 2 ? 0.024 : 0.05; k.verf(kleur, soort === 2 ? MAT.glans : MAT.mat);
  for (let i = 0; i <= n; i++) k.staaf([u(i), op(u(i)) - 0.12, z], [u(i), op(u(i)) + hoog + (soort === 2 ? 0 : 0.08), z], dik * 1.25, 4);
  for (let i = 0; i < n; i++) { const a = u(i), b = u(i + 1), p = (v: number, h: number): P => [v, op(v) + h, z]; k.staaf(p(a, hoog), p(b, hoog), dik, soort === 2 ? 3 : 4); if (soort === 1) { k.staaf(p(a, 0.14), p(b, hoog - 0.06), 0.032, 3); k.staaf(p(a, hoog - 0.06), p(b, 0.14), 0.032, 3); } else k.staaf(p(a, hoog * 0.5), p(b, hoog * 0.5), dik * 0.8, soort === 2 ? 3 : 4); }
}

/** Een voetbruggetje van planken, licht gebogen, met een leuning aan een of aan beide kanten. */
function vonder(k: Bouwer, { x, y, hoek, lang, breed, nr }: Brugje) {
  const l = lang / 2, w = breed / 2, bol = 0.10 + kans(nr, 1) * 0.42, op = (u: number) => 0.1 + bol * (1 - (u / l) ** 2), kleur = [WIT, BRUIN, GRIJS, GROEN, BRUIN, WIT][Math.floor(kans(nr, 2) * 6)], hout: Kleur = kans(nr, 3) > 0.5 ? [138, 116, 92] : [118, 112, 102];
  k.zet(x, 0, -y, hoek); const n = Math.max(6, Math.round(lang / 0.62)), u = (i: number) => -l + (lang * i) / n; k.verf(hout, MAT.mat);
  for (let i = 0; i < n; i++) { const a = u(i), b = u(i + 1), t = 0.86 + 0.24 * kans(nr * 31 + i, 4); k.verf(hout.map(v => v * t) as unknown as Kleur, MAT.mat).vlak([a, op(a), w], [b, op(b), w], [b, op(b), -w], [a, op(a), -w]); }
  k.verf(kleur === WIT ? WIT : hout.map(v => v * 0.72) as unknown as Kleur); for (let i = 0; i < 6; i++) { const a = -l + (lang * i) / 6, b = a + lang / 6; for (const s of [1, -1]) { const p: P[] = [[a, op(a) - 0.24, s * (w + 0.02)], [b, op(b) - 0.24, s * (w + 0.02)], [b, op(b) + 0.03, s * (w + 0.02)], [a, op(a) + 0.03, s * (w + 0.02)]]; k.vlak(...(s > 0 ? p : p.reverse())); } k.vlak([a, op(a) - 0.12, -w], [b, op(b) - 0.12, -w], [b, op(b) - 0.12, w], [a, op(a) - 0.12, w]); }
  if (lang > 7) { k.verf([84, 72, 58]); for (const e of [-1, 1]) for (const s of [-1, 1]) k.staaf([e * l * 0.42, -1.6, s * (w - 0.08)], [e * l * 0.42, op(l * 0.42) - 0.1, s * (w - 0.08)], 0.09, 5); }
  const soort = kans(nr, 5) > 0.72 ? 1 : kans(nr, 5) > 0.5 ? 2 : 0, beide = kans(nr, 6) > 0.38; hek(k, l * 0.93, w - 0.05, op, soort === 2 && kleur === WIT ? ZWART : kleur, soort); if (beide) hek(k, l * 0.93, -w + 0.05, op, soort === 2 && kleur === WIT ? ZWART : kleur, soort);
}

/** Een brug naar de voordeur of de garage: vlak, met een stenen rand of een hek. Boven de vier meter ligt de straat er al, dan komt alleen de rand erbij. */
function oprit(k: Bouwer, los: Bouwer, { x, y, hoek, lang, breed, nr }: Brugje) {
  const l = lang / 2, w = breed / 2, straat = breed >= 4.4, kleur = [WIT, WIT, BRUIN, ZWART, GROEN, WIT][Math.floor(kans(nr, 2) * 6)], soort = Math.floor(kans(nr, 5) * 4); k.zet(x, 0, -y, hoek); los.zet(x, 0, -y, hoek);
  if (!straat) { los.verf(kans(nr, 7) > 0.5 ? [150, 128, 112] : [150, 146, 138], WEG).vlak([-l, 0.035, w], [l, 0.035, w], [l, 0.035, -w], [-l, 0.035, -w]); }
  for (const s of [1, -1]) {
    const z0 = s > 0 ? w - 0.14 : -w - 0.04, z1 = s > 0 ? w + 0.04 : -w + 0.14; k.verf(soort === 3 ? STEEN : BETON, soort === 3 ? MAT.baksteen : MAT.steen).blok(-l, straat ? -0.42 : -0.3, z0, l, 0.16, z1);
    const zz = s * (w - 0.3), donker: P[] = [[-l, -1.4, zz], [l, -1.4, zz], [l, -0.3, zz], [-l, -0.3, zz]]; k.verf([26, 26, 26]).vlak(...(s > 0 ? donker : donker.reverse()));
    if (soort === 3) k.verf(STEEN, MAT.baksteen).blok(-l + 0.1, 0.16, z0, l - 0.1, 0.72, z1, 'o').verf(BETON, MAT.steen).blok(-l + 0.06, 0.72, z0 - 0.04, l - 0.06, 0.8, z1 + 0.04); else hek(k, l * 0.94, s * (w - 0.05), () => 0.16, kleur, soort === 2 && kleur === WIT ? 0 : soort, 0.82);
  }
  if (!straat) k.verf([40, 38, 36]).vlak([-l, -0.3, -w + 0.1], [l, -0.3, -w + 0.1], [l, -0.3, w - 0.1], [-l, -0.3, w - 0.1]);
}
export function bruggetjes(k: Bouwer, los: Bouwer) { for (const b of BRUGGETJES) if (b.breed < 2.3) vonder(k, b); else if (b.breed < 24) oprit(k, los, b); k.zet(); los.zet(); }
