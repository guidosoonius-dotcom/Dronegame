// Voegt alles samen wat bovenop de kale stad komt: gevels, landmarks en aankleding, met hun schaduw en botsvorm.
import { BufferAttribute, BufferGeometry } from 'three';
import { bouwAankleding, leesPlekken, type Groep } from './aankleding';
import { Bouwer } from './bouwer';
import { bouwGevels, leesGevels, winkelpanden, type Pand } from './gevels';
import { bouwSintJan, bouwStadhuis } from './landmarks';

export interface Extra { gevels: Int16Array; nokken: Int16Array; plekken: Int16Array }
export interface Verrijking { muren: BufferGeometry; detail: BufferGeometry; schaduw: BufferGeometry[]; groepen: Groep[]; bots: Float32Array[]; winkels: Set<number> }

export const winkelsIn = (e: Extra) => winkelpanden(leesGevels(e.gevels));

/** Een vorm waar alleen tegen gebotst wordt: palen van lantaarns en parasols. */
function botsvorm(e: Extra) {
  const b = new Bouwer();
  for (const p of leesPlekken(e.plekken)) {
    if (p.soort === 1) b.zet(p.x, 0, -p.y).ring(0, 0, 0.11, 0.11, 0, 3.2, 4).ring(0, 0, 0.26, 0.26, 3.2, 4.0, 4);
    if (p.soort === 4) b.zet(p.x, 0, -p.y).ring(0, 0, 1.4, 1.4, 2.12, 2.28, 6).ring(0, 0, 1.4, 0.02, 2.28, 2.72, 6);
  }
  return b;
}

export function verrijk(e: Extra, panden: Pand[], winkels: Set<number>): Verrijking {
  const vast = new Bouwer(), los = new Bouwer(), hoog = new Bouwer();
  const muren = bouwGevels(leesGevels(e.gevels), e.nokken, panden, winkels, vast, los);
  hoog.nr = panden.findIndex(p => p.soort === 2); bouwStadhuis(hoog, los); hoog.nr = panden.findIndex(p => p.soort === 1); bouwSintJan(hoog);
  const detail = samen([vast, hoog, los]), schim = (b: Bouwer) => { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(b.punten), 3)); g.setAttribute('aPand', new BufferAttribute(new Float32Array(b.nummers), 2)); return g; };
  return { muren, detail, schaduw: [muren, schim(vast), schim(hoog)], groepen: bouwAankleding(leesPlekken(e.plekken)), bots: [muren.attributes.position.array as Float32Array, new Float32Array(vast.punten), new Float32Array(hoog.punten), new Float32Array(botsvorm(e).punten)], winkels };
}

function samen(delen: Bouwer[]): BufferGeometry {
  const g = delen.map(d => d.bouw()), n = g.reduce((s, x) => s + x.attributes.position.count, 0), uit = new BufferGeometry();
  const plak = <T extends Float32Array | Int8Array | Uint8Array>(naam: string, a: T, stap: number, norm: boolean) => { let o = 0; for (const x of g) { a.set(x.attributes[naam].array as T, o); o += x.attributes[naam].array.length; } uit.setAttribute(naam, new BufferAttribute(a, stap, norm)); };
  plak('position', new Float32Array(n * 3), 3, false); plak('normal', new Int8Array(n * 4), 4, true); plak('aKleur', new Uint8Array(n * 4), 4, true);
  uit.setIndex(new BufferAttribute(Uint32Array.from({ length: n }, (_, i) => i), 1));
  return uit;
}
