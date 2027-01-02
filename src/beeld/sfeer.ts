// Licht en kleur per moment. Het gouden uur loopt van `middag` via `goud` naar `schemer`; pijpaarde staat op zichzelf.
import { Color, Vector2, Vector3 } from 'three';

type RGB = [number, number, number];
export interface Sfeer {
  richting: number; hoogte: number; // zon, in graden
  zon: RGB;
  lucht: RGB; // hoeveel van elke foto: gouden uur, schemer, winter
  inFoto?: number; // hoe hoog de zon in de foto staat, in graden, als dat anders is dan in die van het gouden uur
  luchtK: RGB; // hoe fel die foto schijnt
  effen: number; boven: RGB; midden: RGB; onder: RGB; // bij 1 geen foto, maar een egaal verloop
  gloed: RGB;
  hemel: RGB; hemelZ: RGB; hemelW: RGB; hemelS: RGB; laag: RGB; // licht in de schaduw: van boven, van de zonkant, van de andere kant, van opzij, van de straat
  kaats: RGB; kaars: RGB; lamp: RGB; // weerkaatste zon, het licht uit de ramen, de lantaarns
  mist: RGB; // dichtheid, macht, afname met de hoogte
  stralen: number; belichting: number; lampen: number; contrast: number; kleur: number;
}

const s = (r: number, g: number, b: number, k = 1): RGB => [r, g, b].map(v => Math.pow(v / 255, 2.2) * k) as RGB;

const middag: Sfeer = {
  richting: 234, hoogte: 25, zon: [7.0, 4.4, 2.2], lucht: [1, 0, 0], luchtK: [1.75, 1.52, 1.34], effen: 0, boven: [0, 0, 0], midden: [0, 0, 0], onder: [0, 0, 0], gloed: [1.6, 0.95, 0.48],
  hemel: [0.49, 0.50, 0.55], hemelZ: [1.18, 0.87, 0.61], hemelW: [0.31, 0.34, 0.42], hemelS: [0.49, 0.47, 0.47], laag: [0.39, 0.31, 0.24], kaats: [6.0, 3.75, 2.0], kaars: [0.3, 0.14, 0.05], lamp: [0, 0, 0],
  mist: [0.0009, 1.35, 0.010], stralen: 0.20, belichting: 0.90, lampen: 0.22, contrast: 1.26, kleur: 1.16,
};
const goud: Sfeer = {
  ...middag, richting: 240, hoogte: 14, zon: [6.8, 3.75, 1.65], luchtK: [1.70, 1.38, 1.15], gloed: [2.2, 1.1, 0.44],
  hemel: [0.45, 0.45, 0.55], hemelZ: [1.26, 0.82, 0.52], hemelW: [0.28, 0.31, 0.41], hemelS: [0.47, 0.43, 0.46], laag: [0.38, 0.28, 0.21], kaats: [6.4, 3.5, 1.65], kaars: [0.6, 0.27, 0.08], lamp: [4, 2.2, 0.8],
  mist: [0.0012, 1.3, 0.012], stralen: 0.32, belichting: 0.92, lampen: 0.5,
};
const schemer: Sfeer = {
  ...middag, richting: 246, hoogte: 4, zon: [3.9, 1.5, 0.52], lucht: [0, 1, 0], luchtK: [1.7, 1.6, 1.7], gloed: [2.4, 0.8, 0.22],
  hemel: [0.27, 0.28, 0.47], hemelZ: [0.92, 0.5, 0.36], hemelW: [0.17, 0.20, 0.36], hemelS: [0.29, 0.25, 0.36], laag: [0.17, 0.14, 0.15], kaats: [3.2, 1.15, 0.5], kaars: [1.9, 0.84, 0.25], lamp: [40, 21, 7],
  mist: [0.0016, 1.28, 0.014], stralen: 0.34, belichting: 1.22, lampen: 1,
};
const winter: Sfeer = {
  ...middag, richting: 238, hoogte: 11, zon: [0.95, 0.74, 0.84], lucht: [0, 0, 1], luchtK: [0.82, 0.83, 0.88], gloed: [0.6, 0.34, 0.3],
  hemel: [0.16, 0.27, 0.59], hemelZ: [0.34, 0.34, 0.53], hemelW: [0.11, 0.19, 0.45], hemelS: [0.15, 0.23, 0.49], laag: [0.13, 0.18, 0.35], kaats: [0.42, 0.41, 0.56], kaars: [2.3, 1.02, 0.30], lamp: [36, 19, 6.6],
  mist: [0.0026, 1.35, 0.008], stralen: 0.05, belichting: 0.83, lampen: 1, contrast: 1.22, kleur: 1.12,
};

const meng = (a: Sfeer, b: Sfeer, k: number) => Object.fromEntries(Object.entries(a).map(([n, v]) => {
  const w = b[n as keyof Sfeer];
  return [n, Array.isArray(v) ? v.map((x, i) => x + ((w as RGB)[i] - x) * k) : v + ((w as number) - v) * k];
})) as unknown as Sfeer;

export type Stijl = 'goud' | 'pijpaarde';

/** `avond` loopt van 0 (laat in de middag) tot 1 (de zon is bijna onder). */
export function sfeerOp(stijl: Stijl, avond: number): Sfeer {
  if (stijl === 'pijpaarde') return winter;
  const t = Math.min(1, Math.max(0, avond));
  return t < 0.5 ? meng(middag, goud, t * 2) : meng(goud, schemer, t * 2 - 1);
}

/** Het licht achter het menu. De zon staat hier net links buiten beeld, zodat de letters tegen een lichte avondlucht staan en de toren een randje licht vangt. */
export const affiche: Record<Stijl, Sfeer> = {
  goud: { ...sfeerOp('goud', 0.3), richting: 322, hoogte: 15, belichting: 1, stralen: 0.14 },
  pijpaarde: { ...winter, richting: 304, hoogte: 10, luchtK: [1.9, 1.85, 1.85], hemel: [0.3, 0.38, 0.66], hemelZ: [0.7, 0.55, 0.62], hemelW: [0.2, 0.27, 0.5], hemelS: [0.3, 0.34, 0.55], zon: [1.5, 1.05, 1.0], belichting: 1.12 },
};
/** Gouda als wit kleimodel, voor de kaart op de uitslag: de winterstad zonder lampen, in zacht wit licht. */
export const klei: Sfeer = {
  ...winter, hoogte: 17, zon: [1.9, 1.72, 1.62], effen: 1, boven: s(38, 56, 98), midden: s(226, 214, 212), onder: s(240, 228, 220), gloed: [0, 0, 0], hemel: s(208, 200, 210, 1.12), hemelZ: s(206, 196, 202, 0.92), hemelW: s(200, 192, 204, 0.86), hemelS: s(204, 195, 204, 0.9), laag: s(198, 184, 186, 0.7),
  kaats: [1.3, 1.2, 1.16], kaars: [0, 0, 0], lamp: [0, 0, 0], mist: [0.0014, 1.2, 0.01], stralen: 0, belichting: 1.46, lampen: 0,
};

export function zonRichting(f: Sfeer, uit = new Vector3()) {
  const a = (f.richting * Math.PI) / 180, h = (f.hoogte * Math.PI) / 180;
  return uit.set(Math.sin(a) * Math.cos(h), Math.sin(h), -Math.cos(a) * Math.cos(h));
}

const kleur = () => ({ value: new Color() });
export const sfeerUniforms = () => ({
  uZon: { value: new Vector3() }, uZonK: kleur(), uBoven: kleur(), uMidden: kleur(), uOnder: kleur(), uGloed: kleur(), uLuchtK: kleur(), uLuchtZ: { value: new Vector3(0, 1, 0) },
  uHemel: kleur(), uHemelZ: kleur(), uHemelW: kleur(), uHemelS: kleur(), uLaag: kleur(), uKaats: kleur(), uKaars: kleur(), uLampK: kleur(),
  uMist: { value: new Vector3() }, uStralen: { value: 0 }, uBel: { value: 1 }, uLampen: { value: 0 }, uSneeuw: { value: 0 }, uEffen: { value: 0 }, uFilm: { value: new Vector2(1.2, 1.2) },
});

const ZON_IN_FOTO = [11.6, 12.3]; // zo hoog staat de zon in de panorama's, in graden: gouden uur en schemer, winter

export function zetSfeer(u: ReturnType<typeof sfeerUniforms>, f: Sfeer, stijl: Stijl) {
  zonRichting(f, u.uZon.value);
  const k = (c: { value: Color }, v: RGB) => c.value.setRGB(...v), winters = f.lucht[2] > 0.5;
  k(u.uZonK, f.zon); k(u.uBoven, f.boven); k(u.uMidden, f.midden); k(u.uOnder, f.onder); k(u.uGloed, f.gloed); k(u.uLuchtK, f.luchtK);
  k(u.uHemel, f.hemel); k(u.uHemelZ, f.hemelZ); k(u.uHemelW, f.hemelW); k(u.uHemelS, f.hemelS); k(u.uLaag, f.laag); k(u.uKaats, f.kaats); k(u.uKaars, f.kaars); k(u.uLampK, f.lamp);
  u.uLuchtZ.value.set((f.richting * Math.PI) / 180, Math.log((f.inFoto ?? ZON_IN_FOTO[winters ? 1 : 0]) / 90) / Math.log(f.hoogte / 90), winters ? 0 : f.lucht[1]);
  u.uMist.value.set(...f.mist); u.uStralen.value = f.stralen; u.uBel.value = f.belichting; u.uLampen.value = f.lampen; u.uSneeuw.value = stijl === 'pijpaarde' ? 1 : 0; u.uEffen.value = f.effen; u.uFilm.value.set(f.contrast, f.kleur);
}
