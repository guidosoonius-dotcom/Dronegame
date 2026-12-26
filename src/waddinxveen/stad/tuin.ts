// Bomen van Waddinxveen: de hoogtekaart levert ze, hier gaan er weg die ergens in de weg staan.
import type { Bouwer } from '../../stad/bouwer';
/** Soort boom, in de duizendtallen van de straal: 0 straatboom, 1 rode beuk met stam, 2 groene heester, 3 zijkruin van de beuk, 4 heester in herfstkleur. */
export const boomMaat = (v: number) => ({ soort: Math.floor(v / 1000), straal: (v % 1000) / 40 });
export function metTuin(a: Int16Array): Int16Array { return a; }
export function tuinBots(_b: Bouwer) {}
export function bouwTuin(_k: Bouwer) {}
