// Het oude raadhuis aan de Zuidkade. Hier ook wat alleen een schaduw geeft: het brugdek, dat zelf beweegt en daarom ergens anders getekend wordt.
import type { Bouwer } from '../../stad/bouwer';
import { BRUG, VAL } from './hefbrug';
import { HOOG } from './helling';
import { raadhuis } from './raadhuis';
export const STADHUIS = { x: 158.8, y: 78.2 };
export const FIETSENREK: { x: number; y: number; extra: number; hoek: number }[] = [];
export function stadhuisRanden(): [number, number, number, number][] { return []; }
export function bouwStadhuis(k: Bouwer, los: Bouwer, schijn: Bouwer) { raadhuis(k, los); schijn.zet(BRUG.x, HOOG, -BRUG.y, BRUG.hoek).blok(-VAL.lang, -0.9, -VAL.breed, VAL.lang, 0, VAL.breed); }
