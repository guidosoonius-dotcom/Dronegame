// De Donkere Sluis van 1670: een bakstenen gewelf van 4,66 meter breed (de maat van 1569) onder de straat door, met aan de Havenkant twee houten deuren.
// Ze draaien naar de Haven toe open. Komt de vloed op, dan drukt het water ze vanzelf dicht. Plaatselijk loopt u (+x) naar de Haven, v (+z) naar de Westhaven.
import { MAT, type Kleur } from '../../stad/bouwer';
import { dobbel, EIK, H, IJZER, NATHOUT, nrVan, tint, ZIE, type Timmer, type Werk } from '../../gouda1450/stad/hout';
import { BAK, BAKDONKER, NATUUR } from '../../gouda1450/stad/metsel';

type P = [number, number, number];
/** `half`: halve lengte van het gewelf. `b`: halve breedte. `spil`: waar de deuren draaien. `kamer`: daar begint de deurkamer met zijn vlakke zoldering op `zolder`. `dek`: hoogte van de straat. */
export const SLUIS = { x: 42, y: -151, hoek: -0.748, half: 8.55, b: 2.33, spil: 5.06, kamer: 4.55, zolder: 1.78, dek: 2.55, oprit: 13 } as const;
const C = Math.cos(SLUIS.hoek), S = Math.sin(SLUIS.hoek);
/** Van de assen van de sluis naar de kaart. */
export const SP = (u: number, v: number): [x: number, y: number] => [SLUIS.x + u * C + v * S, SLUIS.y + u * S - v * C];
/** En terug: hoe ver iets langs en naast de as van de sluis ligt. */
export const inSluis = (x: number, y: number): [u: number, v: number] => { const a = x - SLUIS.x, b = y - SLUIS.y; return [a * C + b * S, a * S - b * C]; };
/** Hoe ver een punt van het midden van de Haven ligt. */
export const naarHaven = (x: number, y: number) => { let m = 1e9; const L = [SP(SLUIS.half, 0), ...HAVENAS]; for (let i = 1; i < L.length; i++) { const [ax, ay] = L[i - 1], dx = L[i][0] - ax, dy = L[i][1] - ay, t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); m = Math.min(m, Math.hypot(x - ax - dx * t, y - ay - dy * t)); } return m; };
/** De straat loopt als een bult over het gewelf. */
export const dekHoogte = (v: number) => SLUIS.dek * Math.max(0, 1 - (Math.abs(v) / SLUIS.oprit) ** 1.5);
/** Elke deur: lengte tot aan de punt, en de hoek waarover hij draait als hij dichtgaat. */
export const DEUR = { opzij: SLUIS.b + 0.17, punt: 0.9, lang: Math.hypot(0.9, SLUIS.b + 0.17), hoek: Math.atan2(SLUIS.b + 0.17, 0.9), onder: -3.1, top: SLUIS.zolder - 0.1 } as const;
/** Het midden van de Haven, van de Donkere Sluis tot aan de Havensluis bij de IJssel. Tot 12,5 meter aan weerszijden gaat het water met het tij mee. */
export const HAVENAS: [x: number, y: number][] = [[57, -165], [93.8, -201], [113, -225], [133.7, -261], [159, -309], [216.5, -417], [247, -465], [258, -488]];

const VOET = -0.1, R = SLUIS.b, BODEM = -3.3;
const gewelf = (n: number): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (1 - i / n); return [Math.cos(a) * R, VOET + Math.sin(a) * R]; });

export function bouwSluis(w: Werk) {
  const { vast: t, vorm } = w, { x, y, hoek, half: U, spil, kamer, zolder, oprit } = SLUIS, n = 14, boog = gewelf(n), r = dobbel(1569); t.langs(x, y, 0, hoek); vorm.langs(x, y, 0, hoek); vorm.nr = nrVan(ZIE.steen);
  const V = [-oprit, -10.5, -8, -6, -4.4, -3.2, -R, ...boog.slice(1, -1).map(p => p[0]), R, 3.2, 4.4, 6, 8, 10.5, oprit], D = dekHoogte;
  // ---- de straat over het gewelf: gele klinkers in het midden, keien aan de randen
  for (let i = 1; i < V.length; i++) { const a = V[i - 1], b = V[i]; for (const [u0, u1, k, m] of [[-U, -3.1, [136, 124, 106], MAT.steen], [-3.1, 3.1, [158, 132, 94], MAT.baksteen], [3.1, U, [136, 124, 106], MAT.steen]] as [number, number, Kleur, number][]) { const d = Math.max(1, Math.round((u1 - u0) / 2.8)); for (let j = 0; j < d; j++) { const p = u0 + ((u1 - u0) * j) / d, q = u0 + ((u1 - u0) * (j + 1)) / d; t.verf(tint(k, 0.9 + 0.16 * r()), m).vlak([p, D(b), b], [q, D(b), b], [q, D(a), a], [p, D(a), a]); } } vorm.vlak([-U, D(b), b], [U, D(b), b], [U, D(a), a], [-U, D(a), a]); }
  // ---- de twee kopse muren: naar de kom een boog, naar de Haven een rechte opening onder een zware latei
  for (const s of [-1, 1]) t.even(s * U, 0, 0, (s * Math.PI) / 2, () => {
    const gat = (v: number) => (s < 0 ? VOET + Math.sqrt(Math.max(0, R * R - v * v)) : zolder), muur = (a: number, b: number, lo: (v: number) => number) => t.vlak([a, lo(a), 0], [b, lo(b), 0], [b, D(b), 0], [a, D(a), 0]); t.verf(tint(BAK, 0.9), MAT.baksteen); for (let i = 1; i < V.length; i++) { const a = V[i - 1], b = V[i], in_ = a >= -R - 1e-6 && b <= R + 1e-6; muur(a, b, in_ ? gat : () => BODEM); }
    // een plint van natuursteen die door het water groen en bruin is uitgeslagen
    for (const q of [-1, 1]) { const a = q < 0 ? -6.4 : R, b = q < 0 ? -R : 6.4; t.verf(tint(NATUUR, 0.58), MAT.steen).blok(a, BODEM, 0, b, -0.5, 0.12, 'aol').verf(tint(NATUUR, 0.74), MAT.steen).blok(a, -0.5, 0, b, -0.28, 0.16, 'ao'); }
    if (s < 0) for (let i = 1; i <= n; i++) { const [a, b] = boog[i - 1], [c, d] = boog[i], f = 1.17, g = (q: number) => VOET + (q - VOET) * f, sluit = i === n / 2 || i === n / 2 + 1; t.verf(i % 2 ? tint(NATUUR, 0.74 + 0.1 * r()) : tint(BAK, 0.6 + 0.1 * r()), i % 2 ? MAT.steen : MAT.baksteen).vlak([a, b, 0.05], [c, d, 0.05], [c * f, Math.min(g(d), D(c) - 0.02), 0.05], [a * f, Math.min(g(b), D(a) - 0.02), 0.05]).vlak([a * f, Math.min(g(b), D(a) - 0.02), 0.05], [c * f, Math.min(g(d), D(c) - 0.02), 0.05], [c * f, Math.min(g(d), D(c) - 0.02), 0], [a * f, Math.min(g(b), D(a) - 0.02), 0]); void sluit; }
    else { t.verf(tint(EIK, 0.84), H.ligger).blok(-R - 0.55, zolder, -0.02, R + 0.55, zolder + 0.36, 0.1).verf(tint(NATUUR, 0.84), MAT.steen); for (const q of [-1, 1]) for (let h = -0.28, i = 0; h < zolder - 0.05; h += 0.42, i++) { const b = i % 2 ? 0.34 : 0.56; t.blok(Math.min(q * R, q * (R + b)), h, 0, Math.max(q * R, q * (R + b)), Math.min(zolder, h + 0.4), 0.05, 'ao'); } for (let i = 0; i < 9; i++) { const a = -R + (i / 9) * 2 * R, b = a + (2 * R) / 9 - 0.03; t.verf(tint(BAK, 0.74 + 0.16 * r()), MAT.baksteen).vlak([a + (i - 4) * 0.015, zolder + 0.37, 0.03], [b + (i - 4) * 0.015, zolder + 0.37, 0.03], [b + (i - 3.5) * 0.06, Math.min(zolder + 0.7, D(b) - 0.03), 0.03], [a + (i - 4.5) * 0.06, Math.min(zolder + 0.7, D(a) - 0.03), 0.03]); } }
    // de borstwering volgt de bult; aan de straatkant staat hij ook
    for (let i = 1; i < V.length; i++) { const a = V[i - 1], b = V[i], m = Math.abs((a + b) / 2), k = tint(BAK, 0.94 + 0.1 * r()), h = 0.86; if (m > 11) continue; t.verf(k, MAT.baksteen).vlak([a, D(a), 0], [b, D(b), 0], [b, D(b) + h, 0], [a, D(a) + h, 0]).vlak([b, D(b), -0.34], [a, D(a), -0.34], [a, D(a) + h, -0.34], [b, D(b) + h, -0.34]).verf(tint(NATUUR, 0.8), MAT.steen).vlak([a, D(a) + h, 0.07], [b, D(b) + h, 0.07], [b, D(b) + h + 0.13, 0.07], [a, D(a) + h + 0.13, 0.07]).vlak([a, D(a) + h + 0.13, 0.07], [b, D(b) + h + 0.13, 0.07], [b, D(b) + h + 0.13, -0.41], [a, D(a) + h + 0.13, -0.41]).vlak([b, D(b) + h, -0.41], [a, D(a) + h, -0.41], [a, D(a) + h + 0.13, -0.41], [b, D(b) + h + 0.13, -0.41]); }
    for (const q of [-10.5, 10.5]) t.verf(tint(BAK, 0.98), MAT.baksteen).blok(q - 0.3, D(q) - 0.2, -0.47, q + 0.3, D(q) + 1.1, 0.13, 'o').verf(tint(NATUUR, 0.84), MAT.steen).blok(q - 0.37, D(q) + 1.1, -0.54, q + 0.37, D(q) + 1.24, 0.2);
    // vorm: muur met opening, en de borstwering als dunne plaat
    vorm.even(s * U, 0, 0, (s * Math.PI) / 2, () => { for (let i = 1; i < V.length; i++) { const a = V[i - 1], b = V[i], in_ = a >= -R - 1e-6 && b <= R + 1e-6, lo = (v: number) => (in_ ? gat(v) : BODEM), h = Math.abs((a + b) / 2) > 11 ? 0 : 1; vorm.vlak([a, lo(a), 0], [b, lo(b), 0], [b, D(b) + h, 0], [a, D(a) + h, 0]); if (h) vorm.vlak([b, D(b), -0.34], [a, D(a), -0.34], [a, D(a) + h, -0.34], [b, D(b) + h, -0.34]); } });
  });
  // ---- het gewelf van binnen: natte stenen, onderin zwart van het slik
  const lang = 6, rij = (i: number) => -U + ((kamer + U) * i) / lang; for (let i = 0; i < lang; i++) {
    const a = rij(i), b = rij(i + 1); for (let j = 1; j <= n; j++) { const p = boog[j - 1], q = boog[j], nat = Math.min(p[1], q[1]) < 0.5; t.verf(tint(nat ? [104, 88, 70] : BAKDONKER, 0.8 + 0.18 * r()), MAT.baksteen).vlak([a, p[1], p[0]], [b, p[1], p[0]], [b, q[1], q[0]], [a, q[1], q[0]]); if (j % 2) continue; const o = boog[j - 2]; vorm.vlak([a, o[1], o[0]], [b, o[1], o[0]], [b, q[1], q[0]], [a, q[1], q[0]]); }
    for (const s of [-1, 1]) { const v = (q: P[]) => (s < 0 ? q : [...q].reverse()); t.verf(tint([92, 84, 66], 0.84 + 0.16 * r()), MAT.steen).vlak(...v([[a, -1.02, s * R], [b, -1.02, s * R], [b, VOET, s * R], [a, VOET, s * R]])).verf(tint([62, 60, 48], 0.9 + 0.1 * r()), MAT.steen).vlak(...v([[a, BODEM, s * R], [b, BODEM, s * R], [b, -1.02, s * R], [a, -1.02, s * R]])); vorm.vlak(...v([[a, BODEM, s * R], [b, BODEM, s * R], [b, VOET, s * R], [a, VOET, s * R]])); }
    if (i % 2) for (const s of [-1, 1]) t.verf(IJZER, MAT.glans).even((a + b) / 2, -0.42, s * (R - 0.05), 0, () => { for (let j = 0; j < 8; j++) { const p = (j / 8) * 6.283, q = ((j + 1) / 8) * 6.283; t.staaf([Math.cos(p) * 0.14, Math.sin(p) * 0.14, 0], [Math.cos(q) * 0.14, Math.sin(q) * 0.14, 0], 0.022, 4); } }); // ringen om een schip vast te leggen
  }
  // ---- de deurkamer: nissen waar de deuren in wegvallen, en een zoldering van eiken balken
  const N = R + 0.34, Z = zolder + 0.16, n0 = spil - 0.12, n1 = spil + DEUR.lang + 0.16; for (const s of [-1, 1]) {
    const v = (q: P[]) => (s < 0 ? q : [...q].reverse()), zijde = (a: number, b: number, z: number) => { t.verf(tint([112, 96, 78], 0.9), MAT.steen).vlak(...v([[a, BODEM, s * z], [b, BODEM, s * z], [b, -0.4, s * z], [a, -0.4, s * z]])).verf(tint(BAKDONKER, 0.94), MAT.baksteen).vlak(...v([[a, -0.4, s * z], [b, -0.4, s * z], [b, Z, s * z], [a, Z, s * z]])); vorm.vlak(...v([[a, BODEM, s * z], [b, BODEM, s * z], [b, Z, s * z], [a, Z, s * z]])); }, dwars = (a: number, f: number) => { const p: P[] = [[a, BODEM, s * R], [a, BODEM, s * N], [a, Z, s * N], [a, Z, s * R]]; t.verf(tint(NATUUR, 0.7), MAT.steen).vlak(...((f > 0) === (s > 0) ? p.reverse() : p)); };
    zijde(kamer, n0, R); dwars(n0, 1); zijde(n0, n1, N); dwars(n1, -1); zijde(n1, U, R);
  }
  for (let u = kamer; u < U - 0.05; u += 0.4) { const q = Math.min(U - 0.02, u + 0.385); t.verf(tint([112, 88, 64], 0.74 + 0.3 * r()), H.lig).vlak([u, Z, -N], [q, Z, -N], [q, Z, N], [u, Z, N]); } for (const u of [kamer + 0.16, spil + 0.95, spil + 1.9, U - 0.5]) t.verf(tint(EIK, 0.8 + 0.2 * r()), H.ligger).blok(u - 0.13, zolder, -N, u + 0.13, Z + 0.02, N, 'b'); vorm.vlak([kamer, zolder, -N], [U, zolder, -N], [U, zolder, N], [kamer, zolder, N]);
  t.verf(tint(BAKDONKER, 0.9), MAT.baksteen); for (let j = 1; j <= n; j++) { const [p0, p1] = boog[j - 1], [q0, q1] = boog[j]; if (Math.min(p1, q1) < Z) t.vlak([kamer, Z, p0], [kamer, Z, q0], [kamer, Math.min(q1, Z), q0], [kamer, Math.min(p1, Z), p0]); if (Math.max(p1, q1) > Z) t.vlak([kamer, Z, p0], [kamer, Z, q0], [kamer, Math.max(q1, Z), q0], [kamer, Math.max(p1, Z), p0]); } // de stukjes muur tussen het ronde gewelf en de rechte kamer
  // ---- op de straat: paaltjes, een lantaarn met een kaars, en aan de Havenkant dukdalven voor wie moet wachten
  for (const [u, v] of [[-U - 3.6, 3.5], [U + 3.2, -5.6], [U + 5.6, 4.9]]) { const [p, q] = [u, v]; t.verf(NATHOUT, H.nat).balk([p - 0.3, BODEM, q], [p, 0.75, q], 0.28).balk([p + 0.34, BODEM, q + 0.16], [p + 0.06, 0.8, q + 0.05], 0.26).balk([p, BODEM, q - 0.42], [p + 0.02, 0.72, q - 0.08], 0.26).verf([128, 108, 78], 0).ring(p, q, 0.34, 0.34, 0.34, 0.52, 8); vorm.blok(p - 0.3, BODEM, q - 0.3, p + 0.3, 0.8, q + 0.3, 'o'); }
  t.verf(tint(EIK, 0.9), H.balk).blok(U - 0.5, dekHoogte(-3.6), -3.68, U - 0.34, dekHoogte(-3.6) + 3.3, -3.52, 'o'); lantaarn(t, U - 0.42, dekHoogte(-3.6) + 3.3, -3.6);
}

/** Een lantaarn met een kaars, zoals ze sinds de 17e eeuw aan de hoofdstraten en bruggen hingen: vier ruitjes onder een blikken kapje. */
export function lantaarn(t: Timmer, x: number, y: number, z: number) { t.verf([58, 54, 50], MAT.glans).blok(x - 0.13, y, z - 0.13, x + 0.13, y + 0.04, z + 0.13).ring(x, z, 0.24, 0.05, y + 0.42, y + 0.6, 4).ring(x, z, 0.05, 0.03, y + 0.6, y + 0.68, 6); for (const a of [-1, 1]) for (const b of [-1, 1]) t.blok(x + a * 0.12 - 0.012, y + 0.04, z + b * 0.12 - 0.012, x + a * 0.12 + 0.012, y + 0.42, z + b * 0.12 + 0.012, 'ob'); t.verf([196, 200, 186], MAT.glans); for (const s of [-1, 1]) { t.vlak(...(([[-0.11, 0.05, s * 0.118], [0.11, 0.05, s * 0.118], [0.11, 0.41, s * 0.118], [-0.11, 0.41, s * 0.118]] as P[]).map(([a, b, c]): P => [x + a * s, y + b, z + c]))).vlak(...(([[s * 0.118, 0.05, 0.11], [s * 0.118, 0.05, -0.11], [s * 0.118, 0.41, -0.11], [s * 0.118, 0.41, 0.11]] as P[]).map(([a, b, c]): P => [x + a, y + b, z + c * s]))); } }

/** Eén sluisdeur, liggend langs +x vanaf zijn spil, met de gladde kant naar −z·kant (daar drukt de vloed). De constructie is van eiken: een achterhar, een voorhar, regels en een schoor. */
export function sluisdeur(t: Timmer, kant: 1 | -1) {
  const { lang: L, onder: A, top: B } = DEUR, r = dobbel(70 + kant), z = (a: number, b: number): [number, number] => (kant > 0 ? [a, b] : [-b, -a]), [p0, p1] = z(-0.05, 0.02), [h0, h1] = z(0.02, 0.17); const m = 9; for (let i = 0; i < m; i++) { const a = (i / m) * L, b = ((i + 1) / m) * L - 0.002; t.verf(tint([96, 78, 58], 0.74 + 0.4 * r()), H.nat).blok(a, A, p0, b, B, p1); }
  t.verf(tint(EIK, 0.86), H.balk).ring(0.02, 0, 0.15, 0.15, A, B, 8).blok(L - 0.2, A, h0, L, B, h1).verf(tint(EIK, 0.8), H.ligger); for (const y of [A, -2.3, -1.45, -0.6, 0.35, B - 0.28]) t.blok(0.1, y, h0, L - 0.1, y + 0.24, h1); t.verf(tint(EIK, 0.92), H.balk).balk([0.2, A + 0.3, (h0 + h1) / 2], [L - 0.24, B - 0.3, (h0 + h1) / 2], 0.18, 0.13);
  t.verf(IJZER, MAT.glans); for (const y of [-0.5, 0.45, B - 0.18]) { const [a, b] = z(0.17, 0.19); t.blok(0.02, y - 0.03, a, L * 0.62, y + 0.05, b); } const [s0, s1] = z(0.17, 0.24); t.verf(tint(EIK, 1.1), H.plank).blok(L * 0.5 - 0.3, -1.0, s0, L * 0.5 + 0.3, 0.28, s1).verf(IJZER, MAT.glans).staaf([L * 0.5, 0.2, s1], [L * 0.5, B - 0.06, s1], 0.03, 5); // de schuif waarmee je water doorlaat
}
