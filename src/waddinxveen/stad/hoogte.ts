// Hoe hoog je staat als je niet op straat staat: op het dek van het Gouweplein, of op het perron van het station.
import dektuin from './data/dektuin.json';
import { opPerron } from './spoor';

const DEK = dektuin.hoog + 0.07, VLAK = dektuin.vlak as number[][][];
/** Ligt deze plek (oost, noord) op het dek met de daktuinen? */
export function opDek(x: number, y: number): boolean {
  return VLAK.some(v => { let in_ = false; for (let i = 0, j = v.length - 1; i < v.length; j = i++) { const [a, b] = v[i], [c, d] = v[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) in_ = !in_; } return in_; });
}
export const staHoogte = (x: number, y: number): number => opDek(x, y) ? DEK : opPerron(x, y);
