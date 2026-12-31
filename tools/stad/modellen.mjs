// Haalt modellen van Polyfork op, maakt ze lichter en zet ze samen in één klein bestand: modellen.txt.
// Gebruik: node tools/stad/modellen.mjs WERKMAP UITMAP [LIJST.mjs]    (een eigen lijst voor een andere stad of tijd; nodig in WERKMAP/npm: npm i --ignore-scripts meshoptimizer)
// Licentie: gratis in games, ook commercieel, zonder naamsvermelding (https://polyfork.dev/licensing).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { deflateRawSync, constants } from 'node:zlib';

const [W, UIT, EIGEN] = process.argv.slice(2).map(p => resolve(p));
const { MeshoptSimplifier: MS } = createRequire(join(W, 'npm/x.js'))('meshoptimizer'); await MS.ready;
const MAT = { mat: 0, lamp: 1, glans: 2, doek: 7, pootA: 35, pootB: 36, was: 38, den: 41 };
const LICHT = { ffefc2: 'lamp' };

// naam: [Polyfork-id, hoeveel driehoeken er overblijven, opties]. `zonder` laat onderdelen weg, `alleen` houdt er een over,
// `verf` geeft een kleur een andere kleur (WIT = de kleur die elk exemplaar zelf krijgt), `verfdeel` doet dat per plek, `mat` geeft een kleur en `stof` de rest een ander materiaal en `weg` haalt driehoekjes weg.
const WIT = 'ffffff', STREEP = { a5423a: WIT, '9a3b32': WIT, c2a87e: 'efe3c8', b89b72: 'e4d6b6' }, KLEED = new Set(['c2a87e', 'b89b72']), LIJST = {
  duif: ['pigeon-base', 430], eend: ['duck-base', 340, { weg: (x, y) => y < 0.17, verfdeel: (x, y, z, k) => (k === 'e9d7aa' || k === 'ead9ae' ? (y > 0.415 ? WIT : y > 0.385 ? 'efe9dc' : z > 0.07 ? '7d5038' : '9a9186') : k) }], meeuw: ['herring-gull-base', 330], kat: ['lounging-cat-a35803', 330, { verf: { d59656: WIT } }],
  hond: ['dog-base', 480, { verf: { bb854a: WIT, bf905c: WIT }, deel: (x, y, z) => (y < 0.3 ? (x > 0 === z > 0 ? 'pootA' : 'pootB') : null) }],
  kraam: ['market-stall-94937d', 520, { verfdeel: (x, y, z, k) => (y > 1.4 || KLEED.has(k) ? STREEP[k] : null) ?? k, deel: (x, y, z, k) => (STREEP[k] && (y > 1.4 || KLEED.has(k)) ? 'doek' : null) }], kraamleeg: ['market-stall-94937d', 264, { alleen: ['stall-body'], verfdeel: (x, y, z, k) => (y > 1.4 || KLEED.has(k) ? STREEP[k] : null) ?? k, deel: (x, y, z, k) => (STREEP[k] && (y > 1.4 || KLEED.has(k)) ? 'doek' : null) }],
  bloemenkar: ['flower-seller-s-hand-d617f9', 1050, { zonder: ['veladora-body', 'veladora-glass', 'flame'], weg: (x, y, z, k) => k === 'c98b3a', verf: { e79019: 'd8486e', f3b736: 'f6efe2', ffa52a: 'b56cc4', c4530a: 'c23a4a', a84d13: 'e88aa4' } }], notenkar: ['candied-peanut-cart-234ebe', 900, { zonder: ['hood-glass-mesh', 'gas-bottle-spare-mesh'] }], orgel: ['barrel-organ-cart-30799d', 800],
  kist: ['wooden-crate-e46521', 110], mand: ['basket-of-produce-7420cf', 190],
  fiets: ['city-bicycle-5b67d1', 540, { verf: { '5b6e8c': WIT } }], bank: ['slatted-park-bench-24b90b', 260], bord: ['sandwich-board-sign-cb5e7c', 180], was: ['laundry-line-run-dcbc64', 400, { zonder: ['fixings', 'pulley-wheel', 'line-front-rope', 'line-back-rope'], deel: () => 'was' }],
  boei: ['lifebuoy-on-a-post-57421b', 300, { verf: { e4e2de: 'a09a92', ece7de: 'c4beb2' } }], roeiboot: ['painted-rowing-boat-ca5c1a', 1300, { verf: { '5180ae': WIT } }], lelies: ['lily-pads-b0c5d0', 170], ballon: ['hot-air-balloon-a2a511', 138, { verf: { d83f2c: WIT }, mat: { d83f2c: 'doek', f2e6cf: 'doek' } }],
  kerstboom: ['village-christmas-tree-54277a', 1500, { mat: { '2ee860': 'lamp', ff3b2f: 'lamp', '2f9bff': 'lamp', ffb300: 'lamp' }, verf: { '2ee860': 'ffd98a', ff3b2f: 'ffb45a', '2f9bff': 'ffe2ae', ffb300: 'ffc25a' }, deel: (x, y) => (y > 8.35 ? 'lamp' : null), stof: 'den' }],
  kerstkraam: ['christmas-market-stall-e0ebe9', 1300, { mat: LICHT }], chocola: ['hot-cocoa-stand-884f36', 1000, { mat: LICHT, zonder: ['steam-puff-0', 'steam-puff-1', 'steam-puff-2'] }], boarding: ['rink-board-run-59a111', 140], sneeuwpop: ['snowman-18c02d', 420],
  // kerst langs de route; `den` houdt zijn kleur onder de sneeuw, en de lampjes zet src/stad/kerst.ts er zelf in
  slinger: ['porch-rail-garland-run-e2ba7e', 250, { zonder: ['bulbs'], stof: 'den' }], krans: ['evergreen-door-wreath-b126aa', 170, { stof: 'den' }], boompje: ['cut-fir-in-a-21d18a', 230, { zonder: ['price-tag-card'], stof: 'den' }],
  rendier: ['light-up-wireframe-reindeer-8627df', 620, { verf: { dfe2e3: 'ffd296', ffefc2: 'fff0c8' }, mat: { dfe2e3: 'lamp', ffefc2: 'lamp' }, stof: 'den' }], slee: ['santa-s-sleigh-f1a047', 1250, { mat: LICHT, stof: 'den' }],
  cadeaus: ['wrapped-present-pile-b2ddd9', 380, { stof: 'den' }], cadeau: ['big-wrapped-present-57b639', 300, { stof: 'den' }], kerstbal: ['giant-lawn-ornament-ball-a92ef6', 300, { stof: 'den' }], vuurkorf: ['kagaribi-fire-basket-d28c11', 330, { zonder: ['ring-mesh'] }],
  bomenkraam: ['tree-lot-stand-89557d', 640, { mat: LICHT, zonder: ['price-board-panel'], stof: 'den' }], bomenrek: ['a-frame-cut-tree-7bb743', 480, { stof: 'den' }], brievenbus: ['letters-to-santa-mailbox-f223e5', 300, { zonder: ['letters-mesh'], stof: 'den' }],
};

const hex = k => [0, 2, 4].map(i => parseInt(k.slice(i, i + 2), 16)), srgb = v => Math.round(255 * (v < 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));
const maal = (a, b) => Array.from({ length: 16 }, (_, i) => [0, 1, 2, 3].reduce((s, k) => s + a[k * 4 + (i % 4)] * b[(i >> 2) * 4 + k], 0));
function stand({ matrix, translation: [x, y, z] = [0, 0, 0], rotation: [a, b, c, d] = [0, 0, 0, 1], scale: [p, q, r] = [1, 1, 1] }) {
  return matrix ?? [(1 - 2 * (b * b + c * c)) * p, 2 * (a * b + c * d) * p, 2 * (a * c - b * d) * p, 0, 2 * (a * b - c * d) * q, (1 - 2 * (a * a + c * c)) * q, 2 * (b * c + a * d) * q, 0, 2 * (a * c + b * d) * r, 2 * (b * c - a * d) * r, (1 - 2 * (a * a + b * b)) * r, 0, x, y, z, 1];
}

/** Leest een .glb: alle driehoeken in de rusthouding, met de kleur per hoekpunt als hex. */
function lees(b, { zonder = [], alleen }) {
  const l = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + l)), bin = b.subarray(28 + l), punten = [];
  const haal = i => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type], [T, d] = { 5126: ['readFloatLE', 4], 5125: ['readUInt32LE', 4], 5123: ['readUInt16LE', 2], 5121: ['readUInt8', 1] }[a.componentType], s = v.byteStride ?? n * d, o = (v.byteOffset ?? 0) + (a.byteOffset ?? 0), m = a.normalized ? 2 ** (8 * d) - 1 : 1; return Array.from({ length: a.count }, (_, k) => Array.from({ length: n }, (_, c) => bin[T](o + k * s + c * d) / m)); };
  const loop = (i, ouder) => { const n = j.nodes[i], M = maal(ouder, stand(n)); if (n.mesh !== undefined && !zonder.includes(n.name) && (!alleen || alleen.includes(n.name))) for (const p of j.meshes[n.mesh].primitives) { const P = haal(p.attributes.POSITION), K = haal(p.attributes.COLOR_0), I = p.indices !== undefined ? haal(p.indices).flat() : P.map((_, k) => k), m = n.skin === undefined ? M : [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    for (const k of I) { const [x, y, z] = P[k]; punten.push([[0, 1, 2].map(c => m[c] * x + m[4 + c] * y + m[8 + c] * z + m[12 + c]), K[k].slice(0, 3).map(v => srgb(v).toString(16).padStart(2, '0')).join('')]); } } for (const k of n.children ?? []) loop(k, M); };
  for (const i of j.scenes[j.scene ?? 0].nodes) loop(i, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); return punten;
}

function licht(alle, doel, o) {
  const punten = []; for (let i = 0; i < alle.length; i += 3) { const [a, b, c] = alle.slice(i, i + 3), z = [0, 1, 2].map(k => (a[0][k] + b[0][k] + c[0][k]) / 3); if (!o.weg?.(...z, a[1])) punten.push(a, b, c); }
  const nr = new Map(), pos = [], kl = [], idx = punten.map(([p, k]) => { const s = p.map(v => Math.round(v * 2000)).join() + k; if (!nr.has(s)) { nr.set(s, pos.length / 3); pos.push(...p); kl.push(k); } return nr.get(s); });
  const P = Float32Array.from(pos), A = Float32Array.from(kl.flatMap(k => hex(k).map(v => v / 255))), maat = MS.getScale(P, 3); let I = Uint32Array.from(idx), fout = 0;
  if (I.length / 3 > doel) { [I, fout] = MS.simplifyWithAttributes(I, P, 3, A, 3, [0.35, 0.35, 0.35], null, doel * 3, 0.09, ['Prune']); if (I.length / 3 > doel * 1.15) { const [J, f] = MS.simplifySloppy(I, P, 3, null, doel * 3, 0.05); if (J.length && !o.netjes) [I, fout] = [J, f]; } }
  const hoek = []; for (let i = 0; i < I.length; i += 3) { const t = [0, 1, 2].map(c => I[i + c]), k = t.map(v => kl[v]), z = [0, 1, 2].map(c => (P[t[0] * 3 + c] + P[t[1] * 3 + c] + P[t[2] * 3 + c]) / 3), K = k[0] === k[1] || k[0] === k[2] ? k[0] : k[1], deel = o.deel?.(...z, K), m = MAT[deel ?? o.mat?.[K] ?? o.stof ?? 'mat'], verf = o.verfdeel?.(...z, K) ?? o.verf?.[K] ?? (K === WIT ? 'fefefe' : K); for (const v of t) hoek.push([v, `${verf}${String(m).padStart(3, '0')}`]); } // één kleur per vlak
  return { P, hoek, fout: fout * maat };
}

mkdirSync(join(W, 'city/polyfork'), { recursive: true });
const kop = [], stroom = { p: [], i: [], k: [], verf: [] }; let som = 0;
for (const [naam, [id, doel, o = {}]] of Object.entries(EIGEN ? (await import(EIGEN)).default(LIJST) : LIJST)) {
  const f = join(W, 'city/polyfork', `${id}.glb`); if (!existsSync(f)) { const r = await fetch(`https://polyfork.dev/cdn/${id}.glb`); if (!r.ok) throw new Error(`${id}: ${r.status}`); writeFileSync(f, Buffer.from(await r.arrayBuffer())); }
  const { P, hoek, fout } = licht(lees(readFileSync(f), o), doel, o), S = Math.max(...P.map(Math.abs)) * 1.0001, telling = new Map(); for (let i = 0; i < hoek.length; i += 3) telling.set(hoek[i][1], (telling.get(hoek[i][1]) ?? 0) + 1);
  // hooguit 18 kleuren per model, en lampjes altijd: zeldzame kleuren gaan naar de dichtstbijzijnde
  const vast = [...telling].sort((a, b) => b[1] + 1e5 * +b[0].endsWith('001') - a[1] - 1e5 * +a[0].endsWith('001')).slice(0, 18).map(x => x[0]), dicht = k => vast.includes(k) ? k : vast.reduce((b, v) => { const d = hex(v).reduce((s, c, i) => s + (c - hex(k)[i]) ** 2, 0) + (v.slice(6) === k.slice(6) ? 0 : 1e5); return d < b[0] ? [d, v] : b; }, [Infinity, vast[0]])[1];
  const nr = new Map(), plek = []; let vorig = 0; for (const [v] of hoek) { if (!nr.has(v)) { nr.set(v, nr.size); plek.push(v); } const n = nr.get(v); stroom.i.push(n - vorig); vorig = n; }
  for (const c of [0, 1, 2]) { let w = 0; for (const v of plek) { const q = Math.round((P[v * 3 + c] / S) * 4095); stroom.p.push(q - w); w = q; } }
  for (let i = 0; i < hoek.length; i += 3) stroom.k.push(vast.indexOf(dicht(hoek[i][1]))); for (const k of vast) stroom.verf.push(...hex(k), +k.slice(6));
  kop.push([naam, plek.length, hoek.length / 3, vast.length, +S.toFixed(4)]); som += hoek.length / 3; console.log(naam.padEnd(11), String(hoek.length / 3).padStart(5), 'driehoeken', String(plek.length).padStart(5), 'punten, afwijking', fout.toFixed(3), 'm');
}
const J = Buffer.from(JSON.stringify(kop)), i16 = a => { const b = Buffer.alloc(a.length * 2); a.forEach((v, i) => { const w = ((v << 1) ^ (v >> 31)) & 0xffff; b[i] = w & 255; b[a.length + i] = w >> 8; }); return b; }; // lage en hoge bytes apart: dat pakt beter in
const lengte = Buffer.alloc(4); lengte.writeUInt32LE(J.length); const uit = deflateRawSync(Buffer.concat([lengte, J, Buffer.from(stroom.verf), Buffer.from(stroom.k), i16(stroom.p), i16(stroom.i)]), { level: 9, memLevel: 9, strategy: constants.Z_DEFAULT_STRATEGY }).toString('base64');
writeFileSync(join(UIT, 'modellen.txt'), uit); console.log('samen', som, 'driehoeken,', uit.length, 'tekens');
