// Alles in 1670 wat geen gewoon huis is: muur, poort, bruggen, sluis, Waag, stadhuis en kerk. Elk groot gebouw staat in zijn eigen bestand; hier komt het bij elkaar.
import type { Werk } from '../../gouda1450/stad/hout';
import { bouwRaadhuis } from './raadhuis';
import { bouwBruggen } from './bruggen';
import { bouwDrukte, type Plek } from './drukte';
import { bouwGebouwen, OPZIJ } from './gebouwen';
import { bouwKerk } from './grotekerk';
import { bouwHaven } from './haven';
import { bouwMolens, MOLENS } from './molens';
import { bouwMuren } from './muren';
import { bouwRaam } from './raam';
import { bouwSchepen } from './schepen';
import { bouwSluis } from './sluis';
import { bouwVee } from './vee';
import { bouwVerstopt } from './verstopt';
import { bouwVismarkt } from './vismarkt';
import { bouwWaag } from './waag';

/** Rondom deze plekken komt geen gewoon huis: oost, noord en straal. */
const PLEK: [x: number, y: number, straal: number][] = [...MOLENS.map((m): [number, number, number] => [m.x, m.y, 11]), [-438, -58, 13], [-439, -78, 13], [-440, -98, 13], ...OPZIJ.map(([x, y]): [number, number, number] => [x, y, 1])];
export const bezet = (x: number, y: number): boolean => PLEK.some(([a, b, r]) => Math.hypot(x - a, y - b) < r);

/** `plan`: wat er los op straat staat; het rekenwerk van tools/gouda1670/drukte.mjs begint met een lege straat. */
export function bouwWerken(w: Werk, plan?: readonly Plek[]) { bouwWaag(w); bouwRaadhuis(w); bouwMuren(w); bouwBruggen(w); bouwRaam(w); bouwMolens(w); bouwVismarkt(w); bouwSluis(w); bouwHaven(w); bouwSchepen(w); bouwGebouwen(w); bouwKerk(w); bouwVee(w); bouwVerstopt(w); bouwDrukte(w, plan); }
