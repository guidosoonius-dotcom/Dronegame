// Voegt alles samen wat bovenop de kale stad komt: gevels, landmarks en aankleding, met hun schaduw en botsvorm.
import { BufferAttribute, BufferGeometry } from 'three';
import { bouwAankleding, leesPlekken, type Groep } from './aankleding';
import { Bouwer, MAT } from './bouwer';
import { bouwGevels, leesGevels, winkelpanden, type Pand } from './gevels';
import { bouwSintJan, bouwStadhuis } from './landmarks';

export interface Extra { gevels: Int16Array; nokken: Int16Array; plekken: Int16Array; leuning: Int16Array; kade?: Int16Array }
export interface Verrijking { muren: BufferGeometry; detail: BufferGeometry; schaduw: BufferGeometry[]; groepen: Groep[]; bots: Float32Array[]; winkels: Set<number> }

export const winkelsIn = (e: Extra) => winkelpanden(leesGevels(e.gevels));

/** Een vorm waar alleen tegen gebotst wordt: palen van lantaarns en parasols. */
function botsvorm(e: Extra) {
  const b = new Bouwer();
  for (let i = 0; i < e.leuning.length; i += 4) { const [x0, y0, x1, y1] = [0, 1, 2, 3].map(j => e.leuning[i + j] / 40); b.zet().vlak([x0, 0, -y0], [x1, 0, -y1], [x1, 1.08, -y1], [x0, 1.08, -y0]); }
  for (const p of leesPlekken(e.plekken)) {
    if (p.soort === 1) b.zet(p.x, 0, -p.y).ring(0, 0, 0.11, 0.11, 0, 3.2, 4).ring(0, 0, 0.26, 0.26, 3.2, 4.0, 4);
    if (p.soort === 4) b.zet(p.x, 0, -p.y).ring(0, 0, 1.4, 1.4, 2.12, 2.28, 6).ring(0, 0, 1.4, 0.02, 2.28, 2.72, 6);
  }
  return b;
}

/** IJzeren leuningen met een gemetselde boog op elke brug, en een hardstenen rand langs de grachten. */
function bouwOevers(e: Extra, b: Bouwer) {
  const Q = 40, stuk = (a: Int16Array, i: number) => { const [x0, y0, x1, y1] = [0, 1, 2, 3].map(j => a[i + j] / Q), l = Math.hypot(x1 - x0, y1 - y0), hoek = Math.atan2(y1 - y0, x1 - x0); return { x0, y0, l, hoek }; };
  for (let i = 0; i < e.leuning.length; i += 4) { // plaatselijk: x langs de rand, +z het water op
    const { x0, y0, l, hoek } = stuk(e.leuning, i), n = Math.max(1, Math.round(l / 1.15)); b.zet(x0, 0, -y0, hoek);
    b.verf([150, 84, 62], MAT.baksteen); const m = 12; for (let k = 0; k < m; k++) { const a = (k / m) * l, c = ((k + 1) / m) * l, boog = (v: number) => (l > 3 ? -0.34 - 0.78 * Math.abs((v / l) * 2 - 1) ** 2.2 : -0.42); b.vlak([a, boog(a), 0.05], [c, boog(c), 0.05], [c, 0.02, 0.05], [a, 0.02, 0.05]).vlak([c, boog(c), 0.05], [a, boog(a), 0.05], [a, boog(a), -1.4], [c, boog(c), -1.4]); }
    b.verf([188, 180, 168], MAT.steen).blok(0, 0, -0.3, l, 0.14, 0.12, 'o');
    b.verf([36, 58, 52], MAT.glans); for (let k = 0; k <= n; k++) { const x = (k / n) * l; b.staaf([x, 0.12, -0.08], [x, 1.06, -0.08], 0.024, 5).ring(x, -0.08, 0.045, 0.012, 1.06, 1.16, 5); }
    for (const y of [0.42, 0.72, 1.02]) b.staaf([0, y, -0.08], [l, y, -0.08], y > 1 ? 0.026 : 0.014, 4);
  }
  if (e.kade) for (let i = 0; i < e.kade.length; i += 4) { const { x0, y0, l, hoek } = stuk(e.kade, i); if (l < 0.05) continue; b.zet(x0, 0, -y0, hoek).verf([172, 164, 152], MAT.steen).vlak([0, 0.035, 0.03], [l, 0.035, 0.03], [l, 0.035, -0.32], [0, 0.035, -0.32]).vlak([0, -0.2, 0.03], [l, -0.2, 0.03], [l, 0.035, 0.03], [0, 0.035, 0.03]); }
}

export function verrijk(e: Extra, panden: Pand[], winkels: Set<number>): Verrijking {
  const vast = new Bouwer(), los = new Bouwer(), hoog = new Bouwer(), oever = new Bouwer();
  const muren = bouwGevels(leesGevels(e.gevels), e.nokken, panden, winkels, vast, los);
  hoog.nr = panden.findIndex(p => p.soort === 2); bouwStadhuis(hoog, los); hoog.nr = panden.findIndex(p => p.soort === 1); bouwSintJan(hoog);
  bouwOevers(e, oever);
  const detail = samen([vast, hoog, los, oever]), schim = (b: Bouwer) => { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(b.punten), 3)); g.setAttribute('aPand', new BufferAttribute(new Float32Array(b.nummers), 2)); return g; };
  return { muren, detail, schaduw: [muren, schim(vast), schim(hoog)], groepen: bouwAankleding(leesPlekken(e.plekken)), bots: [muren.attributes.position.array as Float32Array, new Float32Array(vast.punten), new Float32Array(hoog.punten), new Float32Array(botsvorm(e).punten)], winkels };
}

function samen(delen: Bouwer[]): BufferGeometry {
  const g = delen.map(d => d.bouw()), n = g.reduce((s, x) => s + x.attributes.position.count, 0), uit = new BufferGeometry();
  const plak = <T extends Float32Array | Int8Array | Uint8Array>(naam: string, a: T, stap: number, norm: boolean) => { let o = 0; for (const x of g) { a.set(x.attributes[naam].array as T, o); o += x.attributes[naam].array.length; } uit.setAttribute(naam, new BufferAttribute(a, stap, norm)); };
  plak('position', new Float32Array(n * 3), 3, false); plak('normal', new Int8Array(n * 4), 4, true); plak('aKleur', new Uint8Array(n * 4), 4, true);
  uit.setIndex(new BufferAttribute(Uint32Array.from({ length: n }, (_, i) => i), 1));
  return uit;
}
