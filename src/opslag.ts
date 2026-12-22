// Alles blijft op het toestel. Er gaat niets naar een server.
import type { Comfort } from './beeld/beeld';
import type { Besturing } from './invoer/duimen';
import type { Ronde } from './spel/proef';
import type { Gevoeligheid } from './tuning';

export interface Bewaard {
  comfort: Comfort;
  gevoeligheid: Gevoeligheid;
  omgekeerd: boolean;
  geluid: boolean;
  meetpaneel: boolean;
  beste: { tijd: number; lichtjes: number };
  rondes: Partial<Record<Besturing, Ronde>>;
}
const SLEUTEL = 'rakelings.stap0';

export function lees(): Bewaard {
  const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const begin: Bewaard = {
    comfort: { horizonVast: rustig, kleineHoek: rustig, geenSchok: rustig, rustigeRand: rustig },
    gevoeligheid: 'normaal', omgekeerd: false, geluid: true, meetpaneel: false, beste: { tijd: 0, lichtjes: 0 }, rondes: {},
  };
  try { const oud = JSON.parse(localStorage.getItem(SLEUTEL) ?? '{}') as Partial<Bewaard>; return { ...begin, ...oud, comfort: { ...begin.comfort, ...oud.comfort } }; } catch { return begin; }
}
export function bewaar(b: Bewaard) { try { localStorage.setItem(SLEUTEL, JSON.stringify(b)); } catch { /* privévenster: dan onthouden we niets */ } }
