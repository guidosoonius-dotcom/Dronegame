// Leest de kleine modellen uit modellen.txt (gemaakt door tools/stad/modellen.mjs) en giet ze in een Bouwer.
import { Matrix4 } from 'three';
import { Bouwer, type Kleur } from './bouwer';

type P = [number, number, number];
interface Model { punten: Float32Array; hoeken: Uint16Array; vlak: Uint8Array; verf: Uint8Array } // `vlak`: welke verf elk driehoekje heeft
export interface Stand { x?: number; y?: number; z?: number; hoek?: number; maat?: number; tint?: Kleur; mat?: number } // `hoek` is wiskundig, net als op de kaart; `mat` geldt voor alle doek

export class Kist {
  private readonly m = new Map<string, Model>();
  constructor(buf: ArrayBuffer) {
    const b = new Uint8Array(buf), n = new DataView(buf).getUint32(0, true), kop = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))) as [string, number, number, number, number][];
    const som = (i: number) => kop.reduce((s, k) => s + (k[i] as number), 0), [nP, nD, nV] = [som(1) * 3, som(2), som(3) * 4]; let v = 4 + n, k = v + nV, p = k + nD, i = p + nP * 2, nr = 0, np = 0;
    const los = (af: number, lang: number, j: number) => { const w = b[af + j] | (b[af + lang + j] << 8); return (w >> 1) ^ -(w & 1); }, pAf = p, iAf = i;
    for (const [naam, punten, drie, verf, maat] of kop) {
      const pos = new Float32Array(punten * 3), hoeken = new Uint16Array(drie * 3);
      for (const c of [0, 1, 2]) for (let j = 0, w = 0; j < punten; j++) { w += los(pAf, nP, np++); pos[j * 3 + c] = (w / 4095) * maat; }
      for (let j = 0, w = 0; j < drie * 3; j++) { w += los(iAf, nD * 3, nr++); hoeken[j] = w; }
      this.m.set(naam, { punten: pos, hoeken, vlak: b.slice(k, k + drie), verf: b.slice(v, v + verf * 4) }); v += verf * 4; k += drie;
    }
  }
  get namen() { return [...this.m.keys()]; }

  /** Zet een model in `b`. Zonder `tint` blijft wit wit, en dan krijgt elk exemplaar zijn eigen kleur in de shader. */
  giet(naam: string, b: Bouwer, { x = 0, y = 0, z = 0, hoek = 0, maat = 1, tint, mat }: Stand = {}, welk?: (p: P, kleur: string) => boolean): Bouwer {
    const m = this.m.get(naam); if (!m) throw new Error(`geen model: ${naam}`);
    const P = (i: number): P => { const j = m.hoeken[i] * 3; return [m.punten[j], m.punten[j + 1], m.punten[j + 2]]; }; b.matrix(new Matrix4().makeRotationY(hoek).scale({ x: maat, y: maat, z: maat } as never).setPosition(x, y, z));
    for (let i = 0; i < m.vlak.length; i++) {
      const v = m.vlak[i] * 4, k: Kleur = [m.verf[v], m.verf[v + 1], m.verf[v + 2]], wit = k[0] + k[1] + k[2] === 765, stof = m.verf[v + 3], [p, q, r] = [P(i * 3), P(i * 3 + 1), P(i * 3 + 2)];
      if (welk && !welk([(p[0] + q[0] + r[0]) / 3, (p[1] + q[1] + r[1]) / 3, (p[2] + q[2] + r[2]) / 3], k.map(c => c.toString(16).padStart(2, '0')).join(''))) continue;
      b.verf(wit && tint ? tint : k, mat !== undefined && (stof === 7 || stof === 38) ? mat : stof).drie(p, q, r);
    }
    return b.zet();
  }
  vorm(naam: string, s?: Stand) { return this.giet(naam, new Bouwer(), s).bouw(); }
}
