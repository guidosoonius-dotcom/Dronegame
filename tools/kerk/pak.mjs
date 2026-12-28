// Mengt wat licht.mjs berekende (lucht, zon en kaarsen los van elkaar), maakt het glad zonder door muren heen te smeren, en pakt het in voor het spel (src/beeld/sintjan.ts leest het terug).
// Gebruik: node tools/kerk/pak.mjs goud|winter IN.bin src/beeld/later/kerk-goud.txt
import { readFileSync, writeFileSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';

/** Hoe sterk elk deel meetelt, per kleur. Binnen is het in het echt honderd keer donkerder dan buiten; het oog went daaraan, en dat zit hierin. */
const MENG = { goud: { lucht: [5.6, 8.2, 13], zon: [5, 6.5, 10], lamp: [0.05, 0.05, 0.05] }, winter: { lucht: [3, 4.6, 8.5], zon: [5, 5, 5.5], lamp: [0.36, 0.42, 0.62] } };
/** Het meeste licht dat erin past, en hoe scheef het licht mag vallen. Horen bij sintjanlicht.ts. */
const TOP = 2.5, SCHEEF = 1.25;

const [stijl, van, naar] = process.argv.slice(2), b = readFileSync(van), a = b.buffer.slice(b.byteOffset, b.byteOffset + b.length), kop = new Float32Array(a, 0, 11), [nu, nh, nv] = kop, n = nu * nh * nv, vol = new Float32Array(a, 44, n * 36), goed = new Uint8Array(a, 44 + n * 144, n), buren = new Uint8Array(a, 44 + n * 145, n), nf = kop[9] * kop[10], vloer = new Float32Array(a.slice(44 + n * 146, 44 + n * 146 + nf * 4)), M = MENG[stijl];
let L = new Float32Array(n * 12); for (let i = 0; i < n; i++) if (goed[i]) for (let k = 0; k < 12; k++) L[i * 12 + k] = vol[i * 36 + k] * M.lucht[k % 3] + vol[i * 36 + 12 + k] * M.zon[k % 3] + vol[i * 36 + 24 + k] * M.lamp[k % 3];
const STAP = [1, nu, nu * nh], N = [nu, nh, nv], as = i => [i % nu, Math.floor(i / nu) % nh, Math.floor(i / (nu * nh))];
for (let ronde = 0; ronde < 3; ronde++) { // elk punt schuift op naar zijn buren, maar alleen naar buren die het kan zien
  const U = new Float32Array(L.length); for (let i = 0; i < n; i++) { if (!goed[i]) continue; const p = as(i); let w = 2; for (let k = 0; k < 12; k++) U[i * 12 + k] = L[i * 12 + k] * 2; for (let q = 0; q < 3; q++) for (const j of [p[q] + 1 < N[q] && buren[i] >> q & 1 ? i + STAP[q] : -1, p[q] > 0 && buren[i - STAP[q]] >> q & 1 && goed[i - STAP[q]] ? i - STAP[q] : -1]) { if (j < 0) continue; w++; for (let k = 0; k < 12; k++) U[i * 12 + k] += L[j * 12 + k]; } for (let k = 0; k < 12; k++) U[i * 12 + k] /= w; } L = U;
}
let vol_ = Uint8Array.from(goed); for (let ronde = 0; ronde < 5; ronde++) { const nieuw = Uint8Array.from(vol_); for (let i = 0; i < n; i++) { if (vol_[i]) continue; const p = as(i); let w = 0; for (let q = 0; q < 3; q++) for (const d of [-1, 1]) { const e = p[q] + d, j = i + d * STAP[q]; if (e < 0 || e >= N[q] || !vol_[j]) continue; w++; for (let k = 0; k < 12; k++) L[i * 12 + k] += L[j * 12 + k]; } if (w) { for (let k = 0; k < 12; k++) L[i * 12 + k] /= w; nieuw[i] = 1; } } vol_ = nieuw; } // in de muren en buiten: het licht van de dichtstbijzijnde plek
const uit = new Uint8Array(n * 12 + nf), klem = v => Math.max(0, Math.min(255, Math.round(v))); let vast = 0;
for (let k = 0; k < 12; k++) for (let i = 0; i < n; i++) { let v; if (!vol_[i]) v = k < 3 ? 0 : 128; else if (k < 3) v = klem(Math.sqrt(L[i * 12 + k] / TOP) * 255); else { const r = (1.7 * L[i * 12 + k]) / Math.max(L[i * 12 + (k % 3)], 1e-4); if (Math.abs(r) > SCHEEF) vast++; v = klem(127.5 + (r / SCHEEF) * 127.5); } uit[k * n + i] = v; }
for (let i = 0; i < nf; i++) uit[n * 12 + i] = klem(255 * (vloer[i] < 0 ? 0.8 : Math.min(1, vloer[i])));
const g = [0, 1, 2].map(k => { let s = 0, m = 0; for (let i = 0; i < n; i++) if (goed[i]) { s += L[i * 12 + k]; m++; } return +(s / m).toFixed(3); });
for (let i = uit.length - 1; i > 0; i--) uit[i] = (uit[i] - uit[i - 1]) & 255; const z = deflateRawSync(uit, { level: 9 }).toString('base64'); writeFileSync(naar, z); console.log(stijl, 'gemiddeld licht', g, 'te scheef', (vast / n / 9 * 100).toFixed(2) + '%', 'bestand', Math.round(z.length / 1024), 'KB');
