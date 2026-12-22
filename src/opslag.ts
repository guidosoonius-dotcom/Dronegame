// Alles blijft op het toestel. Er gaat niets naar een server.
import type { Comfort } from './beeld/beeld';
import type { Besturing } from './invoer/duimen';
import type { Stijl } from './beeld/sfeer';
import type { Ronde } from './spel/proef';
import type { Gevoeligheid } from './tuning';

export interface Bewaard {
  comfort: Comfort;
  gevoeligheid: Gevoeligheid;
  omgekeerd: boolean;
  geluid: boolean;
  meetpaneel: boolean;
  beste: { tijd: number; lichtjes: number };
  stijl: Stijl; beeld: 'auto' | 'mooi' | 'vlot'; politie: boolean; slinger: boolean;
  besturing: Besturing | null; takes: number;
  shot: { punten: number; lijn: number[] } | null; // je beste take
  race: { lijn: number; tijd: number } | null; // snelste tijd, op de lijn met zoveel punten
  kaartjes: string[];
  scherm: { vast: boolean | null; tips: number; klapte: boolean }; // staandvergrendeling: gezien, hoe vaak gevraagd, en of het beeld laatst omklapte
  rondes: Partial<Record<Besturing, Ronde>>;
}
const SLEUTEL = 'rakelings.stap0';

export function lees(): Bewaard {
  const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const begin: Bewaard = {
    comfort: { horizonVast: rustig, kleineHoek: rustig, geenSchok: rustig, rustigeRand: rustig },
    gevoeligheid: 'normaal', omgekeerd: false, geluid: true, meetpaneel: false, beste: { tijd: 0, lichtjes: 0 },
    stijl: 'goud', beeld: 'auto', politie: true, slinger: true, besturing: null, takes: 0, shot: null, race: null, kaartjes: [], scherm: { vast: null, tips: 0, klapte: false }, rondes: {},
  };
  try { const oud = JSON.parse(localStorage.getItem(SLEUTEL) ?? '{}') as Partial<Bewaard>; return { ...begin, ...oud, comfort: { ...begin.comfort, ...oud.comfort } }; } catch { return begin; }
}
export function bewaar(b: Bewaard) { try { localStorage.setItem(SLEUTEL, JSON.stringify(b)); } catch { /* privévenster: dan onthouden we niets */ } }
