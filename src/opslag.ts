// Wat het toestel onthoudt. Alleen je naam en je scores gaan ook naar het scorebord, en pas als je zelf een naam kiest.
import type { Comfort } from './beeld/beeld';
import type { Besturing } from './invoer/duimen';
import type { Stijl } from './beeld/sfeer';
import type { Melding, Speler } from './online/bord';
import { BANEN, type BaanId } from './route';
import { leesAlbum, type Album } from './spel/album';
import type { Ronde } from './spel/proef';
import type { Taal } from './taal';
import type { Gevoeligheid } from './tuning';

/** Wat je op één route hebt bereikt: je beste take, je snelste race op die lijn (met zoveel punten) en welke opdrachten je haalde. */
export interface Baanstand { shot: { punten: number; lijn: number[] } | null; race: { lijn: number; tijd: number } | null; gehaald: boolean[]; ronde?: number } // ronde: je snelste tijd op de route zelf

export interface Bewaard {
  comfort: Comfort;
  gevoeligheid: Gevoeligheid;
  omgekeerd: boolean;
  geluid: boolean; muziek: boolean;
  meetpaneel: boolean;
  stijl: Stijl; beeld: 'auto' | 'mooi' | 'vlot'; slinger: boolean;
  besturing: Besturing | null; takes: number;
  baan: BaanId; banen: Partial<Record<BaanId, Baanstand>>;
  kaartjes: string[]; vondsten: string[]; // panden die je filmde, en verstopte dingen die je vond
  taal?: Taal; // alleen als je zelf een taal koos (src/taal.ts)
  scherm: { vast: boolean | null; tips: number; klapte: boolean }; // staandvergrendeling: gezien, hoe vaak gevraagd, en of het beeld laatst omklapte
  rondes: Partial<Record<Besturing, Ronde>>;
  speler: Speler; wacht: Melding[]; // wie je bent op het scorebord, en scores die nog op verbinding wachten
}
const SLEUTEL = 'rakelings.stap0';

export const baanStand = (b: Bewaard, id: BaanId): Baanstand => (b.banen[id] ??= { shot: null, race: null, gehaald: [false, false, false] });

/** Eerder was er maar één route. Een beste take van toen hoort bij Gracht en Markt. */
export function haalOver(oud: Record<string, unknown>): Partial<Bewaard> {
  const { shot, race, ...rest } = oud as { shot?: Baanstand['shot']; race?: Baanstand['race'] } & Partial<Bewaard>;
  return shot && !rest.banen ? { ...rest, banen: { gracht: { shot, race: race ?? null, gehaald: [false, false, false] } } } : rest;
}

export function lees(): Bewaard {
  const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const begin: Bewaard = {
    comfort: { horizonVast: rustig, kleineHoek: rustig, geenSchok: rustig, rustigeRand: rustig },
    gevoeligheid: 'normaal', omgekeerd: false, geluid: true, muziek: true, meetpaneel: false,
    stijl: 'goud', beeld: 'auto', slinger: true, besturing: null, takes: 0, baan: BANEN[0].id, banen: {}, kaartjes: [], vondsten: [], scherm: { vast: null, tips: 0, klapte: false }, rondes: {}, speler: { sleutel: '', naam: '' }, wacht: [],
  };
  try { const oud = haalOver(JSON.parse(localStorage.getItem(SLEUTEL) ?? '{}') as Record<string, unknown>); return { ...begin, ...oud, comfort: { ...begin.comfort, ...oud.comfort } }; } catch { return begin; }
}
/** Het album staat apart: wordt het ooit te groot, dan blijven je scores en instellingen gewoon staan. */
const ALBUM = 'rakelings.album';
export function leesPlakboek(): Album { try { return leesAlbum(localStorage.getItem(ALBUM)); } catch { return leesAlbum(null); } }
export function bewaarPlakboek(a: Album) { try { localStorage.setItem(ALBUM, JSON.stringify(a)); } catch { /* privévenster, of de opslag is vol */ } }
export function bewaar(b: Bewaard) { try { localStorage.setItem(SLEUTEL, JSON.stringify(b)); } catch { /* privévenster: dan onthouden we niets */ } }
