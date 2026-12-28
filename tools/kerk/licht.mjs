// Bakt het zachte licht in de Sint-Janskerk: vanaf elke plek in de zaal worden een paar honderd stralen gevolgd, door de glazen naar buiten of via kalk, hout en steen nog een paar keer verder.
// Gebruik: node tools/kerk/licht.mjs goud|winter UIT.txt GLAS.f32 [stralen]     GLAS.f32: de kleuren van de glazen (tools/kerk/glaskleur.py)
// De vormen komen rechtstreeks uit het spel (src/stad/sintjan*.ts), dus wie daar iets verandert bakt opnieuw.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { cpus, tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';

const WORTEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

// ---------------------------------------------------------------- stralen zoeken in een boom van dozen
function bouwBoom(P, n) {
  const mid = new Float32Array(n * 3), lo = new Float32Array(n * 3), hi = new Float32Array(n * 3), idx = new Int32Array(n);
  for (let i = 0; i < n; i++) { idx[i] = i; for (let k = 0; k < 3; k++) { const a = P[i * 9 + k], b = P[i * 9 + 3 + k], c = P[i * 9 + 6 + k]; lo[i * 3 + k] = Math.min(a, b, c); hi[i * 3 + k] = Math.max(a, b, c); mid[i * 3 + k] = (lo[i * 3 + k] + hi[i * 3 + k]) / 2; } }
  const D = new Float32Array(n * 2 * 6), K = new Int32Array(n * 2 * 2); let vrij = 1; const stapel = [[0, 0, n]], V = 16;
  while (stapel.length) {
    const [q, a, b] = stapel.pop(), m = b - a, L = [1e9, 1e9, 1e9], H = [-1e9, -1e9, -1e9], l = [1e9, 1e9, 1e9], h = [-1e9, -1e9, -1e9];
    for (let i = a; i < b; i++) { const t = idx[i] * 3; for (let k = 0; k < 3; k++) { L[k] = Math.min(L[k], lo[t + k]); H[k] = Math.max(H[k], hi[t + k]); l[k] = Math.min(l[k], mid[t + k]); h[k] = Math.max(h[k], mid[t + k]); } }
    for (let k = 0; k < 3; k++) { D[q * 6 + k] = L[k] - 1e-4; D[q * 6 + 3 + k] = H[k] + 1e-4; }
    let as = -1, grens = 0, beste = m * 1.0; const opp = (x, y) => { const u = y[0] - x[0], v = y[1] - x[1], w = y[2] - x[2]; return u * v + v * w + w * u; }, heel = opp(L, H) || 1e-9;
    if (m > 3) for (let k = 0; k < 3; k++) {
      const w = h[k] - l[k]; if (w < 1e-5) continue; const T = new Int32Array(V), BL = Array.from({ length: V }, () => [1e9, 1e9, 1e9]), BH = Array.from({ length: V }, () => [-1e9, -1e9, -1e9]);
      for (let i = a; i < b; i++) { const t = idx[i], v = Math.min(V - 1, Math.floor(((mid[t * 3 + k] - l[k]) / w) * V)); T[v]++; for (let j = 0; j < 3; j++) { BL[v][j] = Math.min(BL[v][j], lo[t * 3 + j]); BH[v][j] = Math.max(BH[v][j], hi[t * 3 + j]); } }
      const links = new Float64Array(V); { const x = [1e9, 1e9, 1e9], y = [-1e9, -1e9, -1e9]; let s = 0; for (let v = 0; v < V - 1; v++) { s += T[v]; for (let j = 0; j < 3; j++) { x[j] = Math.min(x[j], BL[v][j]); y[j] = Math.max(y[j], BH[v][j]); } links[v] = s ? s * opp(x, y) : 0; } }
      { const x = [1e9, 1e9, 1e9], y = [-1e9, -1e9, -1e9]; let s = 0; for (let v = V - 1; v > 0; v--) { s += T[v]; for (let j = 0; j < 3; j++) { x[j] = Math.min(x[j], BL[v][j]); y[j] = Math.max(y[j], BH[v][j]); } const kost = 1.2 + (links[v - 1] + (s ? s * opp(x, y) : 0)) / heel; if (kost < beste) { beste = kost; as = k; grens = l[k] + (w * v) / V; } } }
    }
    let c = a; if (as >= 0) { let e = b - 1; c = a; while (c <= e) { if (mid[idx[c] * 3 + as] < grens) c++; else { const t = idx[c]; idx[c] = idx[e]; idx[e--] = t; } } }
    if (as < 0 || c === a || c === b) { K[q * 2] = a; K[q * 2 + 1] = m; continue; }
    const x = vrij; vrij += 2; K[q * 2] = x; K[q * 2 + 1] = 0; stapel.push([x, a, c], [x + 1, c, b]);
  }
  const Q = new Float32Array(n * 9); for (let i = 0; i < n; i++) { const t = idx[i] * 9; for (let k = 0; k < 3; k++) { Q[i * 9 + k] = P[t + k]; Q[i * 9 + 3 + k] = P[t + 3 + k] - P[t + k]; Q[i * 9 + 6 + k] = P[t + 6 + k] - P[t + k]; } }
  return { D: D.slice(0, vrij * 6), K: K.slice(0, vrij * 2), Q, idx };
}
const raak = { t: 0, i: -1, a: 0, b: 0, voor: true }, ST = new Int32Array(96);
/** Het eerste wat een straal raakt. Kanten tellen niet: `voor` zegt of je tegen de voorkant kijkt. */
function straal(B, x, y, z, dx, dy, dz, ver) {
  const { D, K, Q } = B, ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (dz || 1e-9); let s = 0, q = 0, beste = ver, wie = -1, wa = 0, wb = 0, wv = true;
  for (;;) {
    const m = K[q * 2 + 1];
    if (m) for (let i = K[q * 2], e = i + m; i < e; i++) {
      const o = i * 9, e1 = Q[o + 3], e2 = Q[o + 4], e3 = Q[o + 5], f1 = Q[o + 6], f2 = Q[o + 7], f3 = Q[o + 8], px = dy * f3 - dz * f2, py = dz * f1 - dx * f3, pz = dx * f2 - dy * f1, det = e1 * px + e2 * py + e3 * pz; if (det > -1e-12 && det < 1e-12) continue;
      const inv = 1 / det, tx = x - Q[o], ty = y - Q[o + 1], tz = z - Q[o + 2], a = (tx * px + ty * py + tz * pz) * inv; if (a < 0 || a > 1) continue; const qx = ty * e3 - tz * e2, qy = tz * e1 - tx * e3, qz = tx * e2 - ty * e1, b = (dx * qx + dy * qy + dz * qz) * inv; if (b < 0 || a + b > 1) continue;
      const t = (f1 * qx + f2 * qy + f3 * qz) * inv; if (t > 1e-4 && t < beste) { beste = t; wie = i; wa = a; wb = b; wv = det > 0; }
    } else {
      const l = K[q * 2], r = l + 1, A = doos(D, l * 6, x, y, z, ix, iy, iz, beste), C = doos(D, r * 6, x, y, z, ix, iy, iz, beste);
      if (A < beste) { if (C < beste) { if (A < C) { ST[s++] = r; q = l; } else { ST[s++] = l; q = r; } } else q = l; continue; } if (C < beste) { q = r; continue; }
    }
    if (!s) break; q = ST[--s];
  }
  raak.t = beste; raak.i = wie; raak.a = wa; raak.b = wb; raak.voor = wv; return wie >= 0;
}
function doos(D, o, x, y, z, ix, iy, iz, ver) {
  let a = (D[o] - x) * ix, b = (D[o + 3] - x) * ix, t0 = Math.min(a, b), t1 = Math.max(a, b); a = (D[o + 1] - y) * iy; b = (D[o + 4] - y) * iy; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); a = (D[o + 2] - z) * iz; b = (D[o + 5] - z) * iz; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); return t1 >= Math.max(t0, 0) ? Math.max(t0, 0) : 1e30;
}

// ---------------------------------------------------------------- het werk van één draad
const mengK = (a, b, k) => a + (b - a) * k, trap = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function draad() {
  const W = workerData, { B, soort, albedo, uv, normaal, glas, R, stijl, lampen, zon, zonK, N } = W, [nu, nh, nv] = R.n, tel = new Int32Array(W.tel), klaar = new Int32Array(W.klaar), vol = new Float32Array(W.vol), vorig = new Float32Array(W.vorig), goed = new Uint8Array(W.goed), oogP = new Float32Array(W.oog), vloer = new Float32Array(W.vloer), burenZ = new Uint8Array(W.buren), nL = lampen.length / 4, winter = stijl === 'winter';
  let zaad = 1 + W.nr * 7919; const kans = () => { zaad = (zaad * 1664525 + 1013904223) >>> 0; return zaad / 4294967296; };
  const uit = [0, 0, 0], G = [0, 0, 0];
  const lucht = (x, y, z) => { const h = trap(0, 0.9, y), g = Math.max(0, x * zon[0] + y * zon[1] + z * zon[2]) ** 6; if (winter) { uit[0] = mengK(0.36, 0.10, h) + g * 0.30; uit[1] = mengK(0.34, 0.17, h) + g * 0.18; uit[2] = mengK(0.48, 0.42, h) + g * 0.14; } else { uit[0] = mengK(0.95, 0.40, h) + g * 3.0; uit[1] = mengK(0.80, 0.48, h) + g * 1.65; uit[2] = mengK(0.68, 0.70, h) + g * 0.75; } if (y < 0) { const k = 1 - 0.65 * trap(0, -0.25, y); uit[0] *= k; uit[1] *= k; uit[2] *= k; } };
  const ruit = (i, a, b) => { const t = B.idx[i], l = soort[t] - 100, o = t * 6, u = uv[o] * (1 - a - b) + uv[o + 2] * a + uv[o + 4] * b, v = uv[o + 1] * (1 - a - b) + uv[o + 3] * a + uv[o + 5] * b, x = Math.max(0, Math.min(63, Math.floor(u * 64))), y = Math.max(0, Math.min(127, Math.floor(v * 128))), q = ((l * 128 + y) * 64 + x) * 3; G[0] = glas[q]; G[1] = glas[q + 1]; G[2] = glas[q + 2]; };
  // wat het glas aan licht geeft in richting d: de lucht erachter, en een deel dat in het glas zelf verstrooit
  const doorGlas = (i, a, b, x, y, z) => { ruit(i, a, b); const t = B.idx[i] * 3, c = Math.max(0, -(normaal[t] * zon[0] + normaal[t + 1] * zon[1] + normaal[t + 2] * zon[2])); lucht(x, y, z); for (let k = 0; k < 3; k++) uit[k] = G[k] * (uit[k] * 0.75 + (winter ? 0.10 : 0.16) + zonK[k] * c * 0.08); };
  const lees = (x, y, z, nx, ny, nz, o, C) => { // het licht op een vlak met deze normaal, uit de vorige ronde
    const fx = Math.max(0, Math.min(nu - 1.001, (x - R.o[0]) / R.s[0] - 0.5)), fy = Math.max(0, Math.min(nh - 1.001, (y - R.o[1]) / R.s[1] - 0.5)), fz = Math.max(0, Math.min(nv - 1.001, (z - R.o[2]) / R.s[2] - 0.5)), i = Math.floor(fx), j = Math.floor(fy), k = Math.floor(fz), a = fx - i, b = fy - j, c = fz - k; let w = 0; C[0] = C[1] = C[2] = 0;
    for (let q = 0; q < 8; q++) { const p = ((k + (q >> 2)) * nh + j + ((q >> 1) & 1)) * nu + i + (q & 1); if (!goed[p]) continue; const g = (q & 1 ? a : 1 - a) * (q & 2 ? b : 1 - b) * (q & 4 ? c : 1 - c); if (g < 1e-4) continue; w += g; const e = p * 36 + o; for (let m = 0; m < 3; m++) C[m] += g * Math.max(vorig[e + m] * 0.12, vorig[e + m] + 1.7 * (vorig[e + 3 + m] * nx + vorig[e + 6 + m] * ny + vorig[e + 9 + m] * nz)); } if (w > 0) for (let m = 0; m < 3; m++) C[m] /= w; };
  const nw = Math.ceil((nu * nh * nv) / 64), S = [0, 0, 0], T = [0, 0, 0], som = new Float64Array(36), perCel = new Map();
  // rondes: 0 zoekt goede plekken, 1 volgt de stralen en telt het licht van buiten en van de lampen, 2.. telt wat er terugkaatst
  for (let ronde = 0; ronde <= W.rondes; ronde++) {
    const eigen = ronde > 1 ? [...perCel.keys()] : null; for (let beurt = 0; ; beurt++) { // terugkaatsen doet elke draad voor de plekken waar hij de stralen van heeft
      const blok = eigen ? beurt : Atomics.add(tel, ronde, 1); if (eigen ? beurt * 64 >= eigen.length : blok >= nw) break;
      for (let n = blok * 64; n < Math.min(eigen ? eigen.length : nu * nh * nv, blok * 64 + 64); n++) {
        const c = eigen ? eigen[n] : n;
        const iu = c % nu, ih = Math.floor(c / nu) % nh, iv = Math.floor(c / (nu * nh)), cx = R.o[0] + (iu + 0.5) * R.s[0], cy = R.o[1] + (ih + 0.5) * R.s[1], cz = R.o[2] + (iv + 0.5) * R.s[2];
        if (ronde === 0) {
          for (let p = 0; p < 15; p++) {
            const ox = p ? ((p & 1 ? 1 : -1) * (p > 8 ? 0.42 : 0.26)) * R.s[0] : 0, oy = p ? ((p & 2 ? 1 : -1) * (p > 8 ? 0.42 : 0.26)) * R.s[1] : 0, oz = p ? ((p & 4 ? 1 : -1) * (p > 8 ? 0.42 : 0.26)) * R.s[2] : 0, x = cx + ox, y = Math.max(0.12, cy + oy), z = cz + oz; let fout = 0, mis = 0;
            for (let r = 0; r < 26; r++) { const h = 1 - (2 * (r + 0.5)) / 26, s = Math.sqrt(1 - h * h), a = r * 2.399963 + p; if (!straal(B, x, y, z, s * Math.cos(a), h, s * Math.sin(a), 200)) mis++; else if (!raak.voor) fout++; else if (raak.t < 0.05) fout += 0.5; }
            if (fout < 3.5 && mis < 9) { goed[c] = 1; oogP[c * 3] = x; oogP[c * 3 + 1] = y; oogP[c * 3 + 2] = z; break; }
          } continue;
        }
        if (!goed[c]) continue; const x = oogP[c * 3], y = oogP[c * 3 + 1], z = oogP[c * 3 + 2]; som.fill(0);
        if (ronde === 1) { // welke buren zie je vanaf hier? Alleen daarmee mag het licht straks in elkaar overlopen
          let m = 0; for (const [k, d, e] of [[0, 1, iu], [1, nu, ih], [2, nu * nh, iv]]) { if (e + 1 >= R.n[k] || !goed[c + d]) continue; const p = (c + d) * 3, dx = oogP[p] - x, dy = oogP[p + 1] - y, dz = oogP[p + 2] - z, l = Math.hypot(dx, dy, dz); if (!straal(B, x, y, z, dx / l, dy / l, dz / l, l)) m |= 1 << k; } burenZ[c] = m;
          const P = new Float32Array(N * 7), draai = kans() * 6.283, sch = kans(); perCel.set(c, P);
          for (let r = 0; r < N; r++) {
            const h = 1 - (2 * (r + sch)) / N, s = Math.sqrt(Math.max(0, 1 - h * h)), a = r * 2.399963 + draai, dx = s * Math.cos(a), dy = h, dz = s * Math.sin(a), o = r * 7; P[o + 3] = -1;
            const erbij = (k0, q) => { for (let k = 0; k < 3; k++) { som[k0 + k] += q[k]; som[k0 + 3 + k] += q[k] * dx; som[k0 + 6 + k] += q[k] * dy; som[k0 + 9 + k] += q[k] * dz; } };
            if (!straal(B, x, y, z, dx, dy, dz, 400)) { lucht(dx, dy, dz); for (let k = 0; k < 3; k++) uit[k] *= dy > 0.12 ? 1 : 0.35; erbij(0, uit); continue; }
            const t = B.idx[raak.i]; if (soort[t] >= 100) { doorGlas(raak.i, raak.a, raak.b, dx, dy, dz); erbij(0, uit); continue; } if (soort[t] === 13) continue;
            const v = raak.voor ? 1 : -1, nx = normaal[t * 3] * v, ny = normaal[t * 3 + 1] * v, nz = normaal[t * 3 + 2] * v, px = x + dx * raak.t + nx * 0.02, py = y + dy * raak.t + ny * 0.02, pz = z + dz * raak.t + nz * 0.02; P[o] = px; P[o + 1] = py; P[o + 2] = pz; P[o + 3] = t * 2 + (v > 0 ? 0 : 1); S[0] = S[1] = S[2] = T[0] = T[1] = T[2] = 0;
            const cs = nx * zon[0] + ny * zon[1] + nz * zon[2]; if (cs > 0 && straal(B, px, py, pz, zon[0], zon[1], zon[2], 400) && soort[B.idx[raak.i]] >= 100) { ruit(raak.i, raak.a, raak.b); for (let k = 0; k < 3; k++) S[k] = G[k] * zonK[k] * cs; }
            if (nL) { let ws = 0; const g = new Float32Array(nL); for (let l = 0; l < nL; l++) { const ax = lampen[l * 4] - px, ay = lampen[l * 4 + 1] - py, az = lampen[l * 4 + 2] - pz, d2 = ax * ax + ay * ay + az * az + 0.25, cl = (ax * nx + ay * ny + az * nz) / Math.sqrt(d2); g[l] = cl > 0 ? (lampen[l * 4 + 3] * cl) / d2 : 0; ws += g[l]; } if (ws > 1e-6) for (let m = 0; m < 2; m++) { let q = kans() * ws, l = 0; while (l < nL - 1 && (q -= g[l]) > 0) l++; const ax = lampen[l * 4] - px, ay = lampen[l * 4 + 1] - py, az = lampen[l * 4 + 2] - pz, d = Math.hypot(ax, ay, az); if (d < 0.3 || !straal(B, px, py, pz, ax / d, ay / d, az / d, d - 0.25)) { T[0] += ws * 0.5; T[1] += ws * 0.5 * 0.47; T[2] += ws * 0.5 * 0.13; } } }
            for (let k = 0; k < 3; k++) { const al = albedo[t * 3 + k] / Math.PI; S[k] *= al; T[k] *= al; } P[o + 4] = S[0]; P[o + 5] = S[1]; P[o + 6] = S[2]; erbij(12, S); if (nL) erbij(24, T);
          }
          for (let k = 0; k < 36; k++) som[k] *= Math.PI / N; // gemiddelde maal pi: het licht dat op een vlak zou vallen
          if (nL) for (let l = 0; l < nL; l++) { const ax = lampen[l * 4] - x, ay = lampen[l * 4 + 1] - y, az = lampen[l * 4 + 2] - z, d = Math.hypot(ax, ay, az); if (d > 45) continue; if (d > 0.35 && straal(B, x, y, z, ax / d, ay / d, az / d, d - 0.25)) continue; const e = lampen[l * 4 + 3] / (d * d + 0.8) / 4; for (let k = 0; k < 3; k++) { const q = e * [1, 0.47, 0.13][k]; som[24 + k] += q; som[27 + k] += (q * ax) / d; som[30 + k] += (q * ay) / d; som[33 + k] += (q * az) / d; } }
          for (let k = 0; k < 36; k++) vol[c * 36 + k] = som[k]; continue;
        }
        const P = perCel.get(c);
        for (let r = 0; r < N; r++) {
          const o = r * 7, t2 = P[o + 3]; if (t2 < 0) continue; const t = t2 >> 1, v = t2 & 1 ? -1 : 1, nx = normaal[t * 3] * v, ny = normaal[t * 3 + 1] * v, nz = normaal[t * 3 + 2] * v, ax = P[o] - x, ay = P[o + 1] - y, az = P[o + 2] - z, d = Math.hypot(ax, ay, az) || 1;
          for (let g = nL ? 2 : 1; g >= 0; g--) { lees(P[o] + nx * 0.6, P[o + 1] + ny * 0.6, P[o + 2] + nz * 0.6, nx, ny, nz, g * 12, S); for (let k = 0; k < 3; k++) { const q = (S[k] * albedo[t * 3 + k]) / Math.PI; som[g * 12 + k] += q; som[g * 12 + 3 + k] += (q * ax) / d; som[g * 12 + 6 + k] += (q * ay) / d; som[g * 12 + 9 + k] += (q * az) / d; } }
        }
        for (let k = 0; k < 36; k++) vol[c * 36 + k] = eerste[c * 36 + k] + (som[k] * Math.PI) / N;
      }
    }
    // wachten tot iedereen klaar is met deze ronde
    if (Atomics.add(klaar, 0, 1) === W.draden - 1) { rond(ronde); Atomics.store(klaar, 0, 0); Atomics.add(klaar, 1, 1); Atomics.notify(klaar, 1); } else while (Atomics.load(klaar, 1) <= ronde) Atomics.wait(klaar, 1, ronde, 200);
  }
  function rond(r) { if (r === 1) eerste.set(vol); if (r >= 1) vorig.set(vol); }
  // de vloer: hoe diep ligt elk punt tussen wat erop staat
  const [fu, fv, fs] = R.vloer; for (;;) { const j = Atomics.add(tel, 9, 1); if (j >= fv) break; for (let i = 0; i < fu; i++) { const x = R.o[0] + (i + 0.5) * fs, z = R.o[2] + (j + 0.5) * fs; let v = 0; const M = 56; if (!straal(B, x, 0.06, z, 0, 1, 0, 40) || !raak.voor) { vloer[j * fu + i] = -1; continue; } for (let r = 0; r < M; r++) { const q = (r + 0.5) / M, s = Math.sqrt(q), a = r * 2.399963 + ((i * 7 + j * 13) % 11), dy = Math.sqrt(1 - q); if (straal(B, x, 0.06, z, s * Math.cos(a), dy, s * Math.sin(a), 2.6) && soort[B.idx[raak.i]] < 100) v += (1 - raak.t / 2.6) ** 0.7; } vloer[j * fu + i] = v / M; } }
  parentPort.postMessage('klaar');
}
let eerste = null;

// ---------------------------------------------------------------- de baas
async function hoofd() {
  const [stijl, uit, glasPad, n] = process.argv.slice(2), t0 = performance.now(), map = mkdtempSync(path.join(tmpdir(), 'kerk-')), { rolldown } = await import('rolldown');
  writeFileSync(path.join(map, 'in.ts'), ['zaalbouwer', 'sintjanwerk', 'sintjaninboedel', 'sintjan', 'sintjanstof'].map(m => `export * from ${JSON.stringify(path.join(WORTEL, 'src/stad', m))};`).join('\n') + `\nexport { sfeerOp, zonRichting } from ${JSON.stringify(path.join(WORTEL, 'src/beeld/sfeer'))};`);
  const b = await rolldown({ input: path.join(map, 'in.ts'), platform: 'node', resolve: { modules: [path.join(WORTEL, 'node_modules')] }, logLevel: 'silent' }); await b.write({ file: path.join(map, 'uit.mjs'), codeSplitting: false, format: 'esm' }); const M = await import(pathToFileURL(path.join(map, 'uit.mjs')).href); rmSync(map, { recursive: true });
  const k = new M.Zaalbouwer(), g = new M.Glaswerk(); await M.bouwRuimte(k, g); await M.bouwInboedel(k); if (stijl === 'winter') M.bouwKerst(k); const m = k.driehoeken, gm = g.pos.length / 9, som = m + gm, [vak] = k.vakken(1e5), pos = vak.attributes.position.array, kl = vak.attributes.aKleur.array, P = new Float32Array(som * 9), soort = new Uint8Array(som), albedo = new Float32Array(som * 3), uv = new Float32Array(som * 6), nor = new Float32Array(som * 3), SM = M.SM, lin = v => (v / 255) ** 2.2;
  for (let i = 0; i < m; i++) for (let j = 0; j < 3; j++) for (let q = 0; q < 3; q++) P[i * 9 + j * 3 + q] = pos[(i * 3 + j) * 4 + q] * M.STAP; P.set(g.pos, m * 9);
  for (let i = 0; i < gm; i++) { soort[m + i] = 100 + g.laag[i * 3]; for (let j = 0; j < 6; j++) uv[(m + i) * 6 + j] = g.uv[i * 6 + j]; }
  const vast = { [SM.muur]: [0.76, 0.73, 0.67], [SM.gewelf]: [0.17, 0.175, 0.15], [SM.vloer]: [0.17, 0.175, 0.185], [SM.zerk]: [0.2, 0.2, 0.2], [SM.bord]: [0.3, 0.27, 0.22], [SM.ijzer]: [0.05, 0.05, 0.05], [SM.vlam]: [0, 0, 0], [SM.was]: [0.7, 0.66, 0.55], [SM.boog]: [0.55, 0.49, 0.38], [SM.goud]: [0.6, 0.42, 0.14] };
  const vlammen = []; for (let i = 0; i < som; i++) { const c = i < m ? kl[i * 12 + 3] : soort[i]; soort[i] = c; const a = c >= 100 ? [0, 0, 0] : (vast[c] ?? [0, 1, 2].map(q => lin(kl[i * 12 + q]))); albedo.set(a, i * 3); const o = i * 9, ax = P[o + 3] - P[o], ay = P[o + 4] - P[o + 1], az = P[o + 5] - P[o + 2], bx = P[o + 6] - P[o], by = P[o + 7] - P[o + 1], bz = P[o + 8] - P[o + 2]; let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; if (c >= 100) { const q = (i - m) * 9, s = x * g.nor[q] + y * g.nor[q + 1] + z * g.nor[q + 2] < 0 ? -1 : 1; if (s < 0) { for (let e = 0; e < 3; e++) { const t = P[o + 3 + e]; P[o + 3 + e] = P[o + 6 + e]; P[o + 6 + e] = t; } for (let e = 0; e < 2; e++) { const t = uv[i * 6 + 2 + e]; uv[i * 6 + 2 + e] = uv[i * 6 + 4 + e]; uv[i * 6 + 4 + e] = t; } } nor.set([x * s, y * s, z * s], i * 3); } else nor.set([x, y, z], i * 3); if (c === SM.vlam) vlammen.push([(P[o] + P[o + 3] + P[o + 6]) / 3, (P[o + 1] + P[o + 4] + P[o + 7]) / 3, (P[o + 2] + P[o + 5] + P[o + 8]) / 3, l / 2]); }
  // vlammen die bij elkaar staan zijn samen één lamp
  const lampen = new Map(); for (const [x, y, z, a] of vlammen) { const s = `${Math.round(x / 1.6)},${Math.round(y / 1.6)},${Math.round(z / 1.6)}`, q = lampen.get(s) ?? [0, 0, 0, 0]; q[0] += x * a; q[1] += y * a; q[2] += z * a; q[3] += a; lampen.set(s, q); } const heel = [...lampen.values()].reduce((s, q) => s + q[3], 0), sterk = 1000, L = [...lampen.values()].flatMap(q => [q[0] / q[3], q[1] / q[3] + 0.05, q[2] / q[3], (q[3] / heel) * sterk]);
  const F = M.sfeerOp(stijl === 'winter' ? 'pijpaarde' : 'goud', 0.5), w = M.zonRichting(F), c = Math.cos(M.DRAAI), s = Math.sin(M.DRAAI), zon = [w.x * c - w.z * s, w.y, w.x * s + w.z * c], boom = bouwBoom(P, som); console.log(stijl, som, 'driehoeken,', L.length / 4, 'lampen, zon', zon.map(v => v.toFixed(3)).join(' '), 'boom na', ((performance.now() - t0) / 1000).toFixed(1), 's');
  const R = { o: [-4.4, 0, -24.4], s: [1.25, 1.17, 1.2], n: [100, 20, 40], vloer: [500, 192, 0.25] }, cel = R.n[0] * R.n[1] * R.n[2], deel = a => { const b = new SharedArrayBuffer(a.byteLength), t = new a.constructor(b); t.set(a); return t; }, leeg = x => new SharedArrayBuffer(x), D = { draden: Math.max(1, Math.min(3, cpus().length - 1)), rondes: 4, N: +(n ?? 160), stijl, zon, zonK: F.zon, lampen: L, R, B: { D: deel(boom.D), K: deel(boom.K), Q: deel(boom.Q), idx: deel(boom.idx) }, soort: deel(soort), albedo: deel(albedo), uv: deel(uv), normaal: deel(nor), glas: deel(new Float32Array(readFileSync(glasPad).buffer.slice(0))), tel: leeg(64), klaar: leeg(64), vol: leeg(cel * 144), vorig: leeg(cel * 144), eerste: leeg(cel * 144), goed: leeg(cel), oog: leeg(cel * 12), buren: leeg(cel), vloer: leeg(R.vloer[0] * R.vloer[1] * 4) };
  await Promise.all(Array.from({ length: D.draden }, (_, nr) => new Promise((ok, mis) => { const x = new Worker(fileURLToPath(import.meta.url), { workerData: { ...D, nr } }); x.on('message', ok); x.on('error', mis); })));
  const vol = new Float32Array(D.vol), goed = new Uint8Array(D.goed), buren = new Uint8Array(D.buren), vl = new Float32Array(D.vloer); let ng = 0; for (const x of goed) ng += x; console.log('goede plekken', ng, 'van', cel, 'na', ((performance.now() - t0) / 1000).toFixed(1), 's');
  writeFileSync(uit, Buffer.concat([Buffer.from(new Float32Array([...R.n, ...R.o, ...R.s, R.vloer[0], R.vloer[1]]).buffer), Buffer.from(vol.buffer.slice(0)), Buffer.from(goed.buffer.slice(0)), Buffer.from(buren.buffer.slice(0)), Buffer.from(vl.buffer.slice(0))]));
}
if (isMainThread) await hoofd(); else { eerste = new Float32Array(workerData.eerste); draad(); }
