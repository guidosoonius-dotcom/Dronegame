// Een nagebootste beginner: ziet de straat met vertraging, stuurt te veel bij en heeft trillende handen.
// Geen echte speler, wel een vaste maat om de hulp in tuning.ts op af te stellen.
import { Vector3 } from 'three';
import { nieuweActies } from '../src/invoer/acties';
import { naarActies } from '../src/invoer/hoeken';
import { nieuweToestand, stap, vooruit, zetNeer } from '../src/sim/vlucht';
import { BANEN, type Baan } from '../src/route';
import { hangLichtjes, Teller } from '../src/spel/lichtjes';
import { tuning } from '../src/tuning';
import { gouda, toeval } from './hulp';

export interface Aard { traag: number; fel: number; tril: number; volgtLijn: boolean }
// `fel` volgt uit het kruismodel van McRuer: wie trager reageert, kan maar zo hard bijsturen zonder te gaan slingeren.
export const AARD = {
  handig: { traag: 0.22, fel: 1, tril: 2, volgtLijn: true },
  beginner: { traag: 0.35, fel: 0.75, tril: 4, volgtLijn: true },
  verdwaald: { traag: 0.38, fel: 1.4, tril: 5, volgtLijn: false },
} satisfies Record<string, Aard>;

const HANG = new Map(BANEN.map(b => [b, hangLichtjes(gouda, b)]));

export function vlieg(aard: Aard | null, zaad: number, duur: number = tuning.proef.doel, baan: Baan = BANEN[0]) {
  const LICHTJES = HANG.get(baan)!, { start } = baan;
  const DT = 1 / tuning.ritme.hz, r = toeval(zaad), t = nieuweToestand(), a = nieuweActies(tuning.kantel.vlot);
  const teller = new Teller(LICHTJES); zetNeer(t, start.pos, start.yaw, tuning.vlucht.kruis * 0.5);
  const wil: [number, number][] = [], doel = new Vector3(), neus = new Vector3(), dir = new Vector3(), OP = new Vector3(0, 1, 0), klem = (v: number, m: number) => Math.max(-m, Math.min(m, v));
  let s = 0, hand = 0, pols = 0, trilA = 0, trilB = 0, fout = (r() - 0.5) * 0.3;
  for (let i = 0; i < duur / DT; i++) {
    if (aard) {
      if (i % 12 === 0) { // tien keer per seconde kijken en beslissen
        vooruit(t.yaw, neus); let bocht = 0, hoogte = 0;
        if (aard.volgtLijn) {
          while (s < LICHTJES.length - 1 && (LICHTJES[s].distanceTo(t.pos) < 6 || doel.copy(LICHTJES[s]).sub(t.pos).dot(neus) < 2)) s++; // kijkt naar het volgende lichtje
          doel.copy(LICHTJES[s]).sub(t.pos);
          bocht = Math.atan2(doel.x * Math.cos(t.yaw) - doel.z * Math.sin(t.yaw), doel.dot(neus)) * 1.6; hoogte = (doel.y / 12) * 4;
        } else { // vliegt waar ruimte is
          const zie = (h: number) => gouda.kijk(t.pos, dir.copy(neus).applyAxisAngle(OP, h), 25);
          bocht = (zie(-0.5) - zie(0.5)) / 14; hoogte = zie(0) < 12 ? 0.8 : 0.1 * (6 - t.pos.y);
        }
        if (r() < 0.03) fout = (r() - 0.5) * 0.7; // kijkt even verkeerd
        wil.push([klem(bocht * aard.fel + fout, 1), klem(hoogte * aard.fel + fout * 0.5, 1)]);
      }
      const w = wil[Math.max(0, wil.length - 1 - Math.round(aard.traag * 10))];
      hand += (w[0] * 30 - hand) * 6 * DT; pols += (w[1] * 20 - pols) * 6 * DT; // een hand draait niet meteen
      trilA += ((r() - 0.5) * aard.tril * 9 - trilA) * 8 * DT; trilB += ((r() - 0.5) * aard.tril * 9 - trilB) * 8 * DT;
      Object.assign(a, naarActies({ helling: hand + trilA, neiging: pols + trilB }, 'normaal', false));
    }
    if (stap(t, a, gouda, DT)) return { tijd: i * DT, t, lichtjes: teller.gepakt };
    teller.kijk(t.pos);
  }
  return { tijd: duur, t, lichtjes: teller.gepakt };
}
/** Aandeel testers dat binnen drie pogingen de proef haalt, en de gemiddelde tijd per poging. */
export function toets(aard: Aard, testers = 40) {
  let gehaald = 0, eerste = 0, som = 0, n = 0;
  for (let k = 0; k < testers; k++) for (let p = 0; p < tuning.proef.pogingen; p++) {
    const v = vlieg(aard, k * 97 + p * 13 + 1); som += v.tijd; n++;
    if (v.tijd >= tuning.proef.doel && v.lichtjes >= tuning.proef.lichtjes) { gehaald++; if (p === 0) eerste++; break; }
  }
  return { binnenDrie: gehaald / testers, meteen: eerste / testers, gemiddeld: som / n };
}
