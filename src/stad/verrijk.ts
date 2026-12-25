// Voegt alles samen wat bovenop de kale stad komt: gevels, landmarks en aankleding, met hun schaduw en botsvorm.
import { BufferAttribute, BufferGeometry } from 'three';
import { bouwAankleding, leesPlekken, opDeMarkt, type Groep, type Stijl } from './aankleding';
import { Bouwer, MAT } from './bouwer';
import { LAK, type Fiets } from './fiets';
import { bouwGevels, kans, nabij, type Gevel, type Pand } from './gevels';
import { bouwIconen, verfVan } from './iconen';
import { bouwKerk } from './kerk';
import { Dieren } from './dieren';
import { bouwWater } from './water';
import { bouwStadhuis } from './stadhuis';
import { bouwKerst } from './kerst';
import { bouwMarkt } from './markt';
import { Kist } from './modellen';
import { bouwLeven, LEEF } from './leven';
import { WITTE_BRUG } from './plattegrond';
import { bouwToren } from './toren';
import { bouwTuin, tuinBots } from './tuin';
import { bouwStraat, DING, leesDingen } from './straat';

export interface Extra { gevels: Int16Array; nokken: Int16Array; plekken: Int16Array; leuning: Int16Array; dingen: Int16Array; leven: Int16Array; modellen: ArrayBuffer; kade?: Int16Array }
export interface Verrijking { muren: BufferGeometry; detail: BufferGeometry; schaduw: BufferGeometry[]; groepen: Groep[]; bots: Float32Array[]; botsStijl: Record<Stijl, Float32Array>; dieren: Dieren; winkels: Set<number> }

/** Een vorm waar alleen tegen gebotst wordt: palen van lantaarns en parasols. */
function botsvorm(e: Extra) {
  const b = new Bouwer();
  for (let i = 0; i < e.leuning.length; i += 4) { const [x0, y0, x1, y1] = [0, 1, 2, 3].map(j => e.leuning[i + j] / 40); b.zet().vlak([x0, 0, -y0], [x1, 0, -y1], [x1, 1.08, -y1], [x0, 1.08, -y0]); }
  for (const p of leesPlekken(e.plekken)) {
    if (p.soort === 1 && opDeMarkt(p)) b.zet(p.x, 0, -p.y).ring(0, 0, 0.52, 0.52, 2.05, 2.75, 5);
    if (p.soort === 1) b.zet(p.x, 0, -p.y).ring(0, 0, 0.11, 0.11, 0, 3.2, 4).ring(0, 0, 0.26, 0.26, 3.2, 4.0, 4);
    if (p.soort === 4) b.zet(p.x, 0, -p.y).ring(0, 0, 1.4, 1.4, 2.12, 2.28, 6).ring(0, 0, 1.4, 0.02, 2.28, 2.72, 6);
  }
  tuinBots(b); return b;
}

/** Voegt aansluitende stukjes van een lijst [x0, y0, x1, y1, …] samen zolang alles wat ertussen ligt binnen `ruim` van de rechte lijn blijft, tot stukken van hooguit 14 meter. */
function rechter(a: Int16Array, ruim: (x: number, y: number) => number): Int16Array[] {
  const uit: Int16Array[] = []; let van = 0;
  while (van < a.length) {
    const m = ruim(a[van], a[van + 1]); let tot = van; for (let n = van + 4; n < a.length && a[n] === a[n - 2] && a[n + 1] === a[n - 1]; n += 4) {
      const dx = a[n + 2] - a[van], dy = a[n + 3] - a[van + 1], l = Math.hypot(dx, dy); if (l > 14 * 40 || l < 1) break; let goed = true;
      for (let i = van; goed && i < n; i += 4) { const px = a[i + 2] - a[van], py = a[i + 3] - a[van + 1], s = (px * dx + py * dy) / l; goed = Math.abs(px * dy - py * dx) / l <= m && s >= 0 && s <= l; } if (!goed) break; tot = n;
    }
    uit.push(Int16Array.of(a[van], a[van + 1], a[tot + 2], a[tot + 3])); van = tot + 4;
  }
  return uit;
}

/** IJzeren leuningen met een gemetselde boog op elke brug, en een hardstenen rand langs de grachten. */
function bouwOevers(e: Extra, b: Bouwer) {
  const Q = 40, stuk = (a: Int16Array, i: number) => { const [x0, y0, x1, y1] = [0, 1, 2, 3].map(j => a[i + j] / Q), l = Math.hypot(x1 - x0, y1 - y0), hoek = Math.atan2(y1 - y0, x1 - x0); return { x0, y0, l, hoek }; };
  for (let i = 0; i < e.leuning.length; i += 4) { // plaatselijk: x langs de rand, +z het water op
    const { x0, y0, l, hoek } = stuk(e.leuning, i), ver = !nabij(x0, y0, 120), n = Math.max(1, Math.round(l / (ver ? 2.3 : 1.15))); b.zet(x0, 0, -y0, hoek);
    b.verf([150, 84, 62], MAT.baksteen); const m = ver ? 6 : 12; for (let k = 0; k < m; k++) { const a = (k / m) * l, c = ((k + 1) / m) * l, boog = (v: number) => (l > 3 ? -0.34 - 0.78 * Math.abs((v / l) * 2 - 1) ** 2.2 : -0.42); b.vlak([a, boog(a), 0.05], [c, boog(c), 0.05], [c, 0.02, 0.05], [a, 0.02, 0.05]).vlak([c, boog(c), 0.05], [a, boog(a), 0.05], [a, boog(a), -1.4], [c, boog(c), -1.4]); }
    b.verf([188, 180, 168], MAT.steen).blok(0, 0, -0.3, l, 0.14, 0.12, 'o');
    const wit = !!WITTE_BRUG && Math.hypot((e.leuning[i] + e.leuning[i + 2]) / 80 - WITTE_BRUG.x, (e.leuning[i + 1] + e.leuning[i + 3]) / 80 - WITTE_BRUG.y) < 3, bak = l > 3 && kans(i >> 3, 40) < 0.72;
    if (bak) for (let x = 0.75 + 0.5 * kans(i, 41); x < l - 0.7; x += 1.5) { const h = 0.5 + 0.12 * kans(i + Math.round(x), 42), y = 0.66; b.plant([[x - 0.58, y, 0.05], [x + 0.58, y, 0.05], [x + 0.58, y + h, 0.09], [x - 0.58, y + h, 0.09]], 0, x % 2 < 1).plant([[x + 0.58, y, -0.2], [x - 0.58, y, -0.2], [x - 0.58, y + h, -0.24], [x + 0.58, y + h, -0.24]], 0); }
    if (wit) { // het witte bruggetje: houten staanders met een kruis ertussen
      b.verf([244, 240, 230]); const v = Math.max(3, Math.round(l / 1.35)); for (let k = 0; k <= v; k++) { const x = (k / v) * l; b.blok(x - 0.05, 0.1, -0.13, x + 0.05, 1.16, -0.03, 'o'); if (k < v) { const x1 = ((k + 1) / v) * l; b.staaf([x, 0.3, -0.08], [x1, 0.98, -0.08], 0.028, 4).staaf([x, 0.98, -0.08], [x1, 0.3, -0.08], 0.028, 4); } }
      b.blok(0, 1.04, -0.14, l, 1.12, -0.02).blok(0, 0.24, -0.11, l, 0.31, -0.05); continue;
    }
    b.verf([36, 58, 52], MAT.glans); for (let k = 0; k <= n; k++) { const x = (k / n) * l; if (ver) b.vlak([x - 0.03, 0.12, -0.08], [x + 0.03, 0.12, -0.08], [x + 0.03, 1.1, -0.08], [x - 0.03, 1.1, -0.08]); else b.staaf([x, 0.12, -0.08], [x, 1.06, -0.08], 0.024, 5).ring(x, -0.08, 0.045, 0.012, 1.06, 1.16, 5); }
    for (const y of [0.42, 0.72, 1.02]) if (ver) b.vlak([0, y - 0.02, -0.08], [l, y - 0.02, -0.08], [l, y + 0.02, -0.08], [0, y + 0.02, -0.08]); else b.staaf([0, y, -0.08], [l, y, -0.08], y > 1 ? 0.026 : 0.014, 4);
  }
  if (e.kade) for (const g of rechter(e.kade, (x, y) => (nabij(x / Q, y / Q, 70) ? 0.06 : 0.22) * Q)) { // de hardstenen rand, in zo lang mogelijke rechte stukken
    const { x0, y0, l, hoek } = stuk(g, 0), ver = !nabij(g[0] / Q, g[1] / Q, 120) && !nabij(g[2] / Q, g[3] / Q, 120); if (l < 0.05) continue;
    b.zet(x0, 0, -y0, hoek).verf([172, 164, 152], MAT.steen).vlak([0, 0.035, 0.03], [l, 0.035, 0.03], [l, 0.035, -0.52], [0, 0.035, -0.52]); if (!ver) b.vlak([0, -0.2, 0.03], [l, -0.2, 0.03], [l, 0.035, 0.03], [0, 0.035, 0.03]);
  }
  if (e.kade) for (let i = 0; i < e.kade.length; i += 4) { const { x0, y0, l, hoek } = stuk(e.kade, i); if (l < 0.05) continue; const ver = !nabij(x0, y0, 120); b.zet(x0, 0, -y0, hoek);
    const r = (k: number) => kans(i, k); for (let x = r(50) * 3, k = 60; x < l - 0.4; x += 1.6 + 5.5 * r(k + 4), k += 5) { // groen in de voegen, riet in het water en klimop over de rand
      if (ver && r(k + 3) < 0.7) continue; const w = 0.42 + 0.34 * r(k), h = 0.5 + 0.42 * r(k + 1), s = r(k + 2);
      if (s < 0.42) { const z = 0.3, y = -1.14; b.plant([[x - w, y, z], [x + w, y, z], [x + w, y + h, z + 0.06], [x - w, y + h, z + 0.06]], 1, s < 0.2).plant([[x, y, z - w * 0.6], [x, y, z + w * 0.6], [x + 0.05, y + h * 0.9, z + w * 0.6], [x + 0.05, y + h * 0.9, z - w * 0.6]], 1); }
      else if (s < 0.7) b.plant([[x - w * 1.5, -1.0 - 0.1 * s, 0.05], [x + w * 1.5, -1.0 - 0.1 * s, 0.05], [x + w * 1.5, -0.03, 0.055], [x - w * 1.5, -0.03, 0.055]], 2, s < 0.55, true);
      else if (s < 0.86) { const z = -0.62, m = 0.55; b.plant([[x - w * m, 0.02, z], [x + w * m, 0.02, z], [x + w * m, 0.02 + h * m, z], [x - w * m, 0.02 + h * m, z]], 1).plant([[x, 0.02, z - w * m], [x, 0.02, z + w * m], [x, 0.02 + h * m, z + w * m], [x, 0.02 + h * m, z - w * m]], 1, true); }
    } }
}

export function verrijk(e: Extra, panden: Pand[], gevels: Gevel[], winkels: Set<number>, blind: Gevel[]): Verrijking {
  const vast = new Bouwer(), los = new Bouwer(), hoog = new Bouwer(), oever = new Bouwer(), schijn = new Bouwer();
  const k = new Kist(e.modellen), dingen = leesDingen(e.dingen), plekken = leesPlekken(e.plekken);
  const muren = bouwGevels(gevels, e.nokken, panden, winkels, vast, los, blind);
  hoog.nr = panden.findIndex(p => p.soort === 2); schijn.nr = hoog.nr; bouwStadhuis(hoog, los, schijn); hoog.nr = panden.findIndex(p => p.soort === 1); bouwToren(hoog); bouwKerk(hoog, los); bouwIconen(hoog, los); bouwTuin(los);
  bouwOevers(e, oever); const straat = bouwStraat(k, dingen, plekken, gevels, winkels, los), straks = leesDingen(e.leven), leven = bouwLeven(k, straks), fietsen = [...dingen.filter(d => d.soort === DING.fiets), ...straks.filter(d => d.soort === LEEF.fiets)].map((d, i): Fiets => ({ x: d.x, y: d.y, w: d.hoek + Math.PI / 2, kleur: LAK[Math.floor(kans(i, 18) * LAK.length)] })), mensen = bouwAankleding([...plekken, ...leven.plekken], leven.wie, fietsen), markt = bouwMarkt(k), dieren = new Dieren(k, [...dingen, ...leven.dieren], mensen), kerst = bouwKerst(dingen, plekken, gevels, winkels, e.leuning);
  const detail = samen([vast, hoog, los, oever]), schim = (b: Bouwer) => { const g = new BufferGeometry(), [punten, nummers] = b.schim(); for (let i = 0; i < nummers.length; i += 2) nummers[i + 1] = panden[nummers[i]]?.soort === 0 && verfVan(nummers[i]) === undefined ? panden[nummers[i]].stijl!.code : 0; g.setAttribute('position', new BufferAttribute(punten, 3)); g.setAttribute('aPand', new BufferAttribute(nummers, 2)); return g; };
  return { muren, detail, schaduw: [muren, schim(vast), schim(hoog), schim(schijn)], groepen: [...mensen, ...straat, ...markt.groepen, ...dieren.groepen, ...bouwWater(k, dingen, straks, dieren.eend), ...kerst, ...leven.groepen], dieren, botsStijl: markt.bots, bots: [muren.attributes.position.array as Float32Array, new Float32Array(vast.punten), new Float32Array(hoog.punten), new Float32Array(botsvorm(e).punten)], winkels };
}

function samen(delen: Bouwer[]): BufferGeometry {
  const g = delen.map(d => d.bouw()), n = g.reduce((s, x) => s + x.attributes.position.count, 0), uit = new BufferGeometry();
  const plak = <T extends Float32Array | Int8Array | Uint8Array>(naam: string, a: T, stap: number, norm: boolean) => { let o = 0; for (const x of g) { a.set(x.attributes[naam].array as T, o); o += x.attributes[naam].array.length; } uit.setAttribute(naam, new BufferAttribute(a, stap, norm)); };
  plak('position', new Float32Array(n * 3), 3, false); plak('normal', new Int8Array(n * 4), 4, true); plak('aKleur', new Uint8Array(n * 4), 4, true);
  uit.setIndex(new BufferAttribute(Uint32Array.from({ length: n }, (_, i) => i), 1));
  return uit;
}
