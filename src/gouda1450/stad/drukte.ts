// Het volle straatbeeld van 1450: turf, brandhout, vaten, hekken, afdakjes, was en vuurtjes, langs de gevels en op de kade.
// Wat er staat is naar voorbeelden van toen; waar het precies staat is eigen keuze. De plekken zijn vooraf uitgerekend door tools/gouda1450/drukte.mjs, zodat niets in de weg van een deur, een wandelaar of de vlieglijn staat.
import { dobbel, EIK, H, nrVan, tint, VERS, ZIE, type Werk } from './hout';
import { kraam, type Waar } from './marktveld';
import { PLAN } from './drukteplan';
import { bouwSchip } from './schepen';
import { grof, LINNEN, MAAT, SPUL, type Teken } from './straatspul';

/** De was hangt hier aan een lijn op manshoogte, niet tussen de huizen; de shader laat hem vanaf deze hoogte golven. */
export const WASLIJN = 2.05;
export { MAAT } from './straatspul';
export type Soort = keyof typeof MAAT;
export const SOORTEN = Object.keys(MAAT) as Soort[];
/** soort, oost en noord in centimeters, draai in duizendsten, zaad */
export type Plek = readonly [soort: number, x: number, y: number, a: number, zaad: number];

const WAREN: Waar[] = ['brood', 'kaas', 'groente', 'pot', 'mand', 'laken', 'schoen', 'boter'];
const TEKEN: Record<Soort, Teken> = {
  ...SPUL,
  kraam: (w, _t, r, x, y, a) => { kraam(w, x, y, a, WAREN[Math.floor(r() * 8)], 40 + Math.floor(r() * 400), r() < 0.35 ? undefined : tint(LINNEN[1 + Math.floor(r() * 5)], 0.95)); },
  helling: (w, _t, r, x, y, a) => { bouwSchip(w, { x, y, hoek: a, lang: 10, mast: false, lading: 'leeg', op: 2.25 }, 7); const t = w.vast; t.langs(x, y, 0, a).verf(EIK, H.balk); for (let i = -3; i <= 3; i++) t.blok(i * 1.25 - 0.18, 0, -0.5, i * 1.25 + 0.18, 0.34, 0.5, 'o'); for (const s of [-1, 1]) for (let i = -2; i <= 2; i++) t.balk([i * 1.6, 0, s * 2.1], [i * 1.6, 1.7, s * 1.35], 0.12); for (let i = 0; i < 9; i++) t.even(-3 + i * 0.7, 0, 2.1 + r(), r() * 3, () => t.verf(VERS, H.lig).blok(-0.3, 0, -0.06, 0.3, 0.05, 0.06, 'o')); },
};
/** Waar het stinkt, en dus vliegen zitten. */
export const STINKT: Partial<Record<Soort, number>> = { mest: 0.7, vaalt: 1.2, afval: 0.5, privaat: 1, huiden: 1.1, slacht: 1.3, hok: 0.7 };
export const vliegenplek = (plan: readonly Plek[] = PLAN): [x: number, h: number, y: number][] => plan.flatMap(([s, X, Y]) => { const h = STINKT[SOORTEN[s]]; return h ? [[X / 100, h, Y / 100] as [number, number, number]] : []; });
export function bouwDrukte(w: Werk, plan: readonly Plek[] = PLAN) {
  for (const [s, X, Y, a, zaad] of plan) {
    const soort = SOORTEN[s], x = X / 100, y = Y / 100, draai = a / 1000, r = dobbel(zaad * 7 + s); w.vast.langs(x, y, 0, draai); w.vorm.langs(x, y, 0, draai); w.vorm.nr = soort === 'turf' || soort === 'mest' ? nrVan(ZIE.donker) : soort === 'steen' ? nrVan(ZIE.steen) : nrVan(ZIE.hout);
    grof(w, soort, MAAT[soort]);
    TEKEN[soort](w, w.vast, r, x, y, draai);
  }
}
