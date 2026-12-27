// Hoe de gevels van Gouda er in het echt uitzien: muurkleur, raamassen, soort raam, lijst of top, kleur van het dak en of er een winkel in zit. Wat hier niet staat, kiest stijlen.ts zelf, passend bij het bouwjaar.
// Muren en ramen zijn afgelezen van de open schuine luchtfoto's van Beeldmateriaal Nederland en van de foto's en beschrijvingen van de Rijksdienst voor het Cultureel Erfgoed (beide CC BY), het gebruik komt uit de BAG.
// Gemaakt met tools/stad/gevelboek.py en tools/stad/daken.py. Een stad zonder boek heeft hier `undefined` staan.
import data from './data/gevelboek.json';
import daken from './data/daken.json';
import type { Bouwstijl, Lijst, Top } from './stijlen';

/** m muurkleur, e hoeveel verdiepingen, g goothoogte als de kaart die verkeerd heeft, v raamvak, s welke bouwstijlen passen (letters: a is de eerste), r ruit, b boog, d rand, u luik, n band, t top, l lijst. */
interface Huis { m: number; s: string; e?: number; g?: number; v?: number; r?: number; b?: number; d?: number; u?: number; n?: number; t?: string; l?: string }
export interface Boek { /** De stijlen waaruit dit pand mag kiezen, met alles wat vaststaat al ingevuld. */ stijlen(nr: number, alle: Bouwstijl[], jaar: number): Bouwstijl[]; winkel(nr: number): boolean; /** Verdiepingen en goothoogte, als die bekend zijn. */ maat(nr: number): { lagen?: number; goot?: number }; /** Wat er in de etalage ligt, zie gevels.ts. */ waar(nr: number, kans: number): number }

/** De smalste raamas, in meters: veel Goudse huizen hebben drie ramen op vier meter. Vervangt de breedste van de acht maten. */
export const SMAL: number | undefined = 1.12;
const HUIS = data.huis as Record<string, Huis>, ETALAGE = [0, 1, 2, 4, 5], PLEISTER = 16;
export const boek: Boek | undefined = {
  stijlen(nr, alle, jaar) {
    const h = HUIS[nr], dak = [Number(daken[nr] ?? 1)], past = h ? [...h.s].map(c => alle[c.charCodeAt(0) - 97]) : alle.filter(s => jaar >= s.van && jaar <= s.tot);
    return past.map(s => ({
      ...s, dak, vak: h?.v === undefined ? s.vak.map(v => Math.min(v, 6)) : [h.v],
      ...(h && { muur: [h.m], band: h.n === undefined ? (h.m < PLEISTER ? s.band?.map(b => (b === 3 ? 0 : b)) : s.band?.map(b => (b === 1 ? 0 : b))) : [h.n] }),
      ...(h?.r !== undefined && { ruit: [h.r] }), ...(h?.b !== undefined && { boog: [h.b] }), ...(h?.d !== undefined && { rand: [h.d] }), ...(h?.u !== undefined && { luik: [h.u] }), ...(h?.t && { top: [h.t as Top] }), ...(h?.l && { lijst: [h.l as Lijst] }),
    }));
  },
  winkel: nr => data.gebruik[nr] !== '0',
  maat: nr => ({ lagen: HUIS[nr]?.e, goot: HUIS[nr]?.g }),
  waar: (nr, kans) => (data.gebruik[nr] === '2' ? 3 : ETALAGE[Math.floor(kans * ETALAGE.length)]),
};
