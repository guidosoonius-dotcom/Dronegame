// De toets van stap 0: vijf mensen zonder uitleg, elk hooguit drie pogingen. Zuivere logica.
import type { Besturing } from '../invoer/duimen';
import { getal as nl, zeg } from '../taal';
import { tuning } from '../tuning';

export interface Poging { tijd: number; lichtjes: number; fps: number }
export interface Ronde { besturing: Besturing; begonnen: string; testers: Poging[][] }
const P = tuning.proef;

export const nieuweRonde = (besturing: Besturing, nu = new Date()): Ronde => ({ besturing, begonnen: nu.toISOString(), testers: [] });
export const zonderCrash = (p: Poging) => p.tijd >= P.doel;
export const gehaald = (p: Poging) => zonderCrash(p) && p.lichtjes >= P.lichtjes;
const klaar = (t: Poging[]) => t.length >= P.pogingen || t.some(gehaald);

export function noteer(r: Ronde, p: Poging) {
  if (!r.testers.length || klaar(r.testers.at(-1)!)) { if (r.testers.length >= P.testers) return; r.testers.push([]); }
  r.testers.at(-1)!.push(p);
}

export function stand(r: Ronde) {
  const af = r.testers.filter(klaar).length, bezig = r.testers.length > af, laatste = r.testers.at(-1);
  const geslaagd = r.testers.filter(t => t.some(gehaald)).length, alles = af >= P.testers;
  return {
    tester: Math.min(P.testers, af + 1), // wie is aan de beurt, vanaf 1
    poging: bezig && laatste ? laatste.length + 1 : 1,
    testerKlaar: !bezig && !!laatste,
    alles, geslaagd,
    oordeel: !alles ? ('bezig' as const) : geslaagd >= P.nodig ? ('gehaald' as const) : ('niet gehaald' as const),
  };
}

export function alsTekst(r: Ronde, toestel: string): string {
  const s = stand(r), alle = r.testers.flat(), fps = alle.map(p => p.fps).filter(Boolean);
  const vrij = r.testers.filter(t => t.some(zonderCrash)).length;
  return [
    `Rakelings, stap 0, ${r.besturing}, ${r.begonnen.slice(0, 10)}`,
    ...r.testers.map((t, i) => `Tester ${i + 1}: ${t.map(p => `${nl(Math.min(p.tijd, P.doel), 1)} s, ${p.lichtjes} ${zeg('lichtjes', 'lights')}${gehaald(p) ? zeg(' (gehaald)', ' (passed)') : ''}`).join(' | ')}`),
    zeg(`Gehaald: ${s.geslaagd} van ${r.testers.length} testers${s.alles ? `. De toets is ${s.oordeel}.` : `, nog ${P.testers - r.testers.filter(klaar).length} te gaan.`}`, `Passed: ${s.geslaagd} of ${r.testers.length} testers${s.alles ? `. The test is ${s.oordeel === 'gehaald' ? 'passed' : 'not passed'}.` : `, ${P.testers - r.testers.filter(klaar).length} to go.`}`),
    zeg(`Alleen ${P.doel} seconden zonder crash: ${vrij} van ${r.testers.length}`, `Only ${P.doel} seconds without a crash: ${vrij} of ${r.testers.length}`),
    ...(fps.length ? [`${zeg('Beeldsnelheid', 'Frame rate')}: ${nl(fps.reduce((a, b) => a + b, 0) / fps.length)} ${zeg('per seconde', 'per second')}, ${toestel}`] : []),
  ].join('\n');
}
