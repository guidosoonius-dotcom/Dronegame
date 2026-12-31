// De taal van het spel. Beide talen staan naast elkaar op de plek waar de tekst gebruikt wordt: zeg('Nederlands', 'English').
import { MOEDERTAAL } from './moedertaal';
import { NAMEN } from './namen';
import { SLEUTEL } from './sleutel';

export type Taal = 'nl' | 'en';
/** Wat je zelf koos, anders de taal van de stad. Wisselen laadt de pagina opnieuw: zolang het spel draait staat de taal vast. */
function kies(): Taal { try { const { taal } = JSON.parse(localStorage.getItem(SLEUTEL) ?? '{}') as { taal?: unknown }; if (taal === 'nl' || taal === 'en') return taal; } catch { /* privévenster, of geen browser */ } return MOEDERTAAL; }
export const TAAL: Taal = kies();
export const EN = TAAL === 'en';
export const zeg = (nl: string, en: string): string => (EN ? en : nl);
/** Hoe een pand of plek op het scherm heet. In het spel zelf blijft de Nederlandse naam de sleutel. */
export const heet = (naam: string): string => (EN && Object.hasOwn(NAMEN, naam) ? NAMEN[naam] : naam);
/** Een getal zoals deze taal het schrijft: 1.234,5 of 1,234.5. */
export const getal = (n: number, d = 0) => n.toLocaleString(EN ? 'en-GB' : 'nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
/** Eerste, tweede, derde: 1e of 1st. */
export const rang = (n: number) => (EN ? `${n}${(n % 100 > 10 && n % 100 < 14) || n % 10 > 3 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10]}` : `${n}e`);
