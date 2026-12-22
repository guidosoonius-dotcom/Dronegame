// Licht en kleur per moment. Het gouden uur loopt van `middag` via `goud` naar `schemer`; pijpaarde staat op zichzelf.
import { Color, Vector3 } from 'three';

type RGB = [number, number, number];
export interface Sfeer {
  richting: number; hoogte: number; // zon, in graden
  zon: RGB; boven: RGB; midden: RGB; onder: RGB; gloed: RGB; wolk: RGB; wolkSchaduw: RGB;
  hemel: RGB; laag: RGB; kaats: RGB; kaars: RGB;
  mist: RGB; // dichtheid, macht, afname met de hoogte
  stralen: number; belichting: number; lampen: number;
}

const s = (r: number, g: number, b: number, k = 1): RGB => [r, g, b].map(v => Math.pow(v / 255, 2.2) * k) as RGB;

const middag: Sfeer = {
  richting: 236, hoogte: 21, zon: [3.9, 2.34, 1.16], boven: s(120, 148, 176), midden: s(226, 188, 164), onder: s(250, 204, 160), gloed: [1.2, 0.58, 0.24], wolk: s(255, 232, 198, 1.02), wolkSchaduw: s(196, 158, 150),
  hemel: s(150, 168, 204, 1.4), laag: s(156, 138, 128, 1.02), kaats: [4.4, 2.3, 1.1], kaars: [0.3, 0.13, 0.04], mist: [0.0030, 1.35, 0.022], stralen: 0.26, belichting: 0.84, lampen: 0.22,
};
const goud: Sfeer = {
  richting: 240, hoogte: 13, zon: [4.3, 2.06, 0.74], boven: s(150, 122, 148), midden: s(232, 158, 128), onder: s(252, 176, 118), gloed: [1.8, 0.7, 0.2], wolk: s(255, 204, 146, 1.08), wolkSchaduw: s(188, 120, 118),
  hemel: s(142, 150, 190, 1.46), laag: s(152, 126, 120, 1.05), kaats: [5.4, 2.3, 0.86], kaars: [0.6, 0.27, 0.08], mist: [0.0035, 1.32, 0.026], stralen: 0.42, belichting: 0.88, lampen: 0.5,
};
const schemer: Sfeer = {
  richting: 246, hoogte: 4, zon: [3.1, 0.9, 0.28], boven: s(52, 60, 118), midden: s(176, 94, 112), onder: s(248, 130, 82), gloed: [2.1, 0.58, 0.15], wolk: s(255, 138, 100, 1.05), wolkSchaduw: s(112, 72, 108),
  hemel: s(106, 112, 166, 1.1), laag: s(96, 82, 104, 0.95), kaats: [2.8, 0.85, 0.34], kaars: [2.4, 1.05, 0.3], mist: [0.0042, 1.3, 0.03], stralen: 0.36, belichting: 1.1, lampen: 1,
};
const winter: Sfeer = {
  richting: 238, hoogte: 17, zon: [0.62, 0.74, 1.08], boven: s(38, 56, 98), midden: s(120, 143, 186), onder: s(214, 190, 190), gloed: [0.5, 0.25, 0.1], wolk: s(190, 184, 204), wolkSchaduw: s(96, 110, 150),
  hemel: s(150, 172, 220, 0.95), laag: s(110, 122, 158, 0.6), kaats: [1.1, 1.2, 1.6], kaars: [2.7, 1.15, 0.3], mist: [0.0056, 1.45, 0.012], stralen: 0.05, belichting: 1.12, lampen: 1,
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

/** Het licht achter het menu: hetzelfde moment als in het spel, iets ruimer belicht zodat donkere letters goed leesbaar zijn. */
export const affiche: Record<Stijl, Sfeer> = {
  goud: { ...sfeerOp('goud', 0.08), boven: s(196, 178, 178), midden: s(238, 194, 160), belichting: 1.16, stralen: 0.14 },
  pijpaarde: { ...winter, boven: s(116, 142, 190), midden: s(168, 182, 214), onder: s(236, 208, 202), wolk: s(224, 218, 230), wolkSchaduw: s(146, 156, 190), belichting: 1.2 },
};
/** Gouda als wit kleimodel, voor de kaart op de uitslag: de winterstad zonder lampen, in zacht wit licht. */
export const klei: Sfeer = { ...winter, zon: [1.9, 1.72, 1.62], hemel: s(208, 200, 210, 1.12), laag: s(198, 184, 186, 0.7), kaats: [1.3, 1.2, 1.16], kaars: [0, 0, 0], midden: s(226, 214, 212), onder: s(240, 228, 220), gloed: [0, 0, 0], mist: [0.0014, 1.2, 0.01], stralen: 0, belichting: 1.12, lampen: 0 };

export function zonRichting(f: Sfeer, uit = new Vector3()) {
  const a = (f.richting * Math.PI) / 180, h = (f.hoogte * Math.PI) / 180;
  return uit.set(Math.sin(a) * Math.cos(h), Math.sin(h), -Math.cos(a) * Math.cos(h));
}

export const sfeerUniforms = () => ({
  uZon: { value: new Vector3() }, uZonK: { value: new Color() }, uBoven: { value: new Color() }, uMidden: { value: new Color() }, uOnder: { value: new Color() }, uGloed: { value: new Color() },
  uWolk: { value: new Color() }, uWolkS: { value: new Color() }, uHemel: { value: new Color() }, uLaag: { value: new Color() }, uKaats: { value: new Color() }, uKaars: { value: new Color() },
  uMist: { value: new Vector3() }, uStralen: { value: 0 }, uBel: { value: 1 }, uLampen: { value: 0 }, uSneeuw: { value: 0 },
});

export function zetSfeer(u: ReturnType<typeof sfeerUniforms>, f: Sfeer, stijl: Stijl) {
  zonRichting(f, u.uZon.value);
  const k = (c: { value: Color }, v: RGB) => c.value.setRGB(...v);
  k(u.uZonK, f.zon); k(u.uBoven, f.boven); k(u.uMidden, f.midden); k(u.uOnder, f.onder); k(u.uGloed, f.gloed); k(u.uWolk, f.wolk); k(u.uWolkS, f.wolkSchaduw);
  k(u.uHemel, f.hemel); k(u.uLaag, f.laag); k(u.uKaats, f.kaats); k(u.uKaars, f.kaars);
  u.uMist.value.set(...f.mist); u.uStralen.value = f.stralen; u.uBel.value = f.belichting; u.uLampen.value = f.lampen; u.uSneeuw.value = stijl === 'pijpaarde' ? 1 : 0;
}
