// Het kasteel aan de havenmond, met zes torens. Wat zeker is: de maat van 83 bij 37 meter, de Chartertoren op een ronde voet en verder achthoekig, de rechthoekige Kleine IJsseltoren van oranjerode baksteen, en een ronde
// noordoosttoren met natuursteen aan de waterlijn. De hoogte van de muren is waarschijnlijk; de ramen zijn eigen keuze.
import { MAT } from '../../stad/bouwer';
import { DONKER, EIK, H, IJZER, LEI, tint, ZIE, type Werk } from './hout';
import { BAK, boogvulling, boogwand, kruisraam, muur, NATUUR, ronde, spits, spleet, stenen, vierkant, type Boog } from './metsel';

const nr = ZIE.kasteel, steen: typeof BAK = [180, 118, 94];
export function bouwKasteel(w: Werk) {
  const { vast: t, vorm } = w;
  // ---- de gordijnmuren, buiten ligt links van de looprichting
  muur(w, [[325, -448], [329, -470]], 9, 2.5, steen, { nr, bogen: false });
  muur(w, [[260, -457.5], [297, -452], [323, -448]], 9, 2.5, steen, { nr, bogen: false }); muur(w, [[265, -478], [260, -460]], 9, 2.5, steen, { nr, bogen: false });
  // de rivierkant: muurdammen die met ronde bogen aan elkaar zitten
  const L = [[328, -472.5], [300, -476.8], [270, -481.3]] as const; muur(w, L, 9, 2.5, steen, { nr, bogen: false });
  for (let i = 0; i < 2; i++) {
    const [ax, ay] = L[i], [bx, by] = L[i + 1], l = Math.hypot(bx - ax, by - ay), hoek = Math.atan2(by - ay, bx - ax); t.langs(ax, ay, 0, hoek); const n = 8, g = (l - 7) / n, bogen: Boog[] = Array.from({ length: n }, (_, j) => ({ x: -(4 + (j + 0.5) * g), b: g - 0.85, y0: 0.55, ys: 6.7 }));
    t.verf(steen, MAT.baksteen).even(0, 0, 0, Math.PI, () => { boogwand(t, -l + 2.6, -3.6, 0.55, 8.45, 2.05, bogen, 0.8, 8); t.vlak([-l + 2.6, 8.45, 2.05], [-3.6, 8.45, 2.05], [-3.6, 8.45, 1.2], [-l + 2.6, 8.45, 1.2]); t.verf(tint(steen, 0.7), MAT.baksteen); for (const b of bogen) boogvulling(t, b, 1.27); t.verf(tint(NATUUR, 0.74), MAT.steen).blok(-l + 2.4, -2.4, 1.2, -3.4, 0.55, 2.25, 'oa'); for (const [j, b] of bogen.entries()) if (j % 3 === 1) spleet(t, b.x, 2.6, 1.28, 0, steen); });
  }
  // ---- de torens
  // Kleine IJsseltoren: rechthoekig, met een schuin dak tussen twee topgevels
  vierkant(w, 266.4, -481, 0.35, 5, 4.75, 17, { k: [190, 124, 96], kraag: 0, nr, steenvoet: 0.4 }); { const c = Math.cos(0.35), s = Math.sin(0.35); stenen(w, 266.4 - c * 5, -481 - s * 5, c, s, 9.5, 10, 17, 22.6, { k: [190, 124, 96], nr, voet: 16.9 }); }
  t.langs(266.4, -481, 0, 0.35); for (const [x, y, z, a] of [[-2.4, 14.2, 4.76, 0], [0, 14.2, 4.76, 0], [2.4, 14.2, 4.76, 0], [-2.2, 7, 4.76, 0], [1.6, 10.2, 4.76, 0], [-5.01, 14, 1.8, -Math.PI / 2], [-5.01, 14, -1.8, -Math.PI / 2], [-5.01, 8.6, 0.6, -Math.PI / 2], [-5.01, 4, -1.2, -Math.PI / 2]] as const) spleet(t, x, y, z, a, steen, 0.46, 0.95);
  t.verf(tint(steen, 0.86), MAT.baksteen).blok(-5.1, 12.9, -4.85, 5.1, 13.15, 4.85, 'o');
  // halfronde toren midden aan de rivier
  ronde(w, 300, -477.6, 4.2, 13.4, { k: steen, n: 20, dak: { h: 6.4 }, nr, steenvoet: 0.55, spleten: [-0.6, 0.35, 0.9, -1.2], hoek: 0.15 });
  // Grote IJsseltoren: vierkant, met een traptorentje
  vierkant(w, 331, -471.5, 0.15, 4.25, 4.25, 15.4, { k: steen, dak: { h: 6 }, nr, steenvoet: 0.55 }); for (const [x, y, z, a] of [[-1.7, 11.6, 4.26, 0], [1.5, 11.6, 4.26, 0], [0, 6.4, 4.26, 0], [4.26, 11.6, 1.2, Math.PI / 2], [4.26, 7.2, -1, Math.PI / 2], [-4.26, 12, 0, -Math.PI / 2]] as const) spleet(t.langs(331, -471.5, 0, 0.15), x, y, z, a, steen, 0.5, 1.1);
  ronde(w, 326, -466, 1.6, 18.6, { k: steen, n: 8, dak: { h: 5.4 }, nr, kraag: 0.16, voet: 0 });
  // ronde noordoosttoren
  ronde(w, 325, -446.5, 4.6, 12, { k: tint(steen, 0.96), n: 22, dak: { h: 6.4 }, nr, steenvoet: 0.7, spleten: [2.2, 3, 3.8, 1.4] });
  // Chartertoren: ronde voet van meer dan elf meter, daarboven een achthoek van dertien en een halve meter, met de spits eenentwintig
  ronde(w, 297.4, -452, 5.6, 13.2, { k: [184, 122, 98], n: 8, dak: { h: 6.2 }, nr, hoek: 0.15, spleten: [Math.PI * 0.75, Math.PI, Math.PI * 1.25, 0, Math.PI / 2] }); t.langs(297.4, -452, 0, 0).verf(tint(NATUUR, 0.84), MAT.steen).ring(0, 0, 6.05, 5.95, -2.4, 0.35, 24, 0.5, true).ring(0, 0, 5.95, 5.35, 0.35, 0.7, 24, 0.5, true).ring(0, 0, 5.8, 5.8, 9.4, 9.65, 8);
  // Nieuwe Haventoren met de poort aan de kant van de stad
  vierkant(w, 256.5, -462, 0.55, 4.75, 4.75, 13.4, { k: steen, dak: { h: 5.6 }, nr, steenvoet: 0.3 }); t.langs(256.5, -462, 0, 0.55);
  t.even(0, 0, 0, -Math.PI / 2, () => { const poort: Boog = { x: 0, b: 3.1, y0: 0.25, ys: 2.7 }; t.verf(tint(NATUUR, 0.92), MAT.steen); boogwand(t, -2.3, 2.3, 0.25, 5.2, 4.95, [poort], 0.18, 10); t.verf(DONKER, 0); boogvulling(t, poort, 4.79, 10); t.verf(IJZER, 0); for (let i = -3; i <= 3; i++) t.blok(i * 0.42 - 0.035, 1.9, 4.8, i * 0.42 + 0.035, 4.1 - Math.abs(i) * 0.24, 4.87, 'oa'); t.blok(-1.5, 2.4, 4.8, 1.5, 2.48, 4.88, 'a').blok(-1.4, 3.1, 4.8, 1.4, 3.18, 4.88, 'a'); for (const x of [-1.6, 1.6]) kruisraam(t, x, 8.2, 4.78, 0, 1.1, 1.8); // de ophaalbrug
    t.verf(EIK, H.lig).blok(-1.6, 0.05, 4.8, 1.6, 0.28, 10.6).verf(tint(EIK, 0.9), H.balk); for (const x of [-1.75, 1.75]) t.balk([x, 0.3, 10.2], [x, 5.4, 10.2], 0.28).balk([x, 5.4, 4.6], [x, 5.5, 11.6], 0.24).staaf([x, 5.4, 11.3], [x, 0.5, 10.8], 0.02); t.balk([-1.75, 5.35, 10.2], [1.75, 5.35, 10.2], 0.24); });
  // ---- de gebouwen binnen de muren
  const z = stenen(w, 303, -471.5, 0.989, 0.148, 9.5, 24, 9.5, 16.6, { k: steen, nr }); for (let i = 0; i < 5; i++) { z.voor(303, -471.5, 0, 0.989, 0.148); for (const s of [-1, 1]) kruisraam(t, s * 4.76, 5.4, -3.4 - i * 4.3, (s * Math.PI) / 2, 1.5, 2.7); } t.verf(steen, MAT.baksteen).blok(2.2, 12, -9, 3.6, 18.4, -7.8, 'o').blok(-3.6, 12, -18, -2.2, 18.2, -16.8, 'o'); spitsje(w, 312, -470.2, 16.4);
  stenen(w, 306, -454.5, 0.989, 0.148, 7, 17, 8.5, 13.6, { k: tint(steen, 0.95), nr }); for (let i = 0; i < 4; i++) kruisraam(t, 3.51, 4.8, -2.6 - i * 3.9, Math.PI / 2, 1.2, 2.2); stenen(w, 268, -462, 0.989, 0.148, 6, 20, 5, 9.2, { k: tint(steen, 0.95), nr }); for (let i = 0; i < 4; i++) kruisraam(t, 3.01, 1.8, -3 - i * 4.4, Math.PI / 2, 1.1, 1.8);
  // smalle ophaalbrug aan de oostkant
  t.langs(341, -468, 0, 0.15).verf(EIK, H.lig).blok(-6, 0.15, -1.1, 8, 0.4, 1.1).verf(tint(EIK, 0.8), H.nat); for (const x of [-3, 1.5, 6]) for (const s of [-0.95, 0.95]) t.balk([x, -2.4, s], [x, 0.2, s], 0.26); t.verf(EIK, H.balk); for (const s of [-1.2, 1.2]) t.balk([8, 0, s], [8, 6, s], 0.3).balk([2.2, 5.9, s], [9.5, 6.1, s], 0.24); t.balk([8, 5.8, -1.2], [8, 5.8, 1.2], 0.26); vorm.langs(341, -468, 0, 0.15).blok(-6, 0.15, -1.1, 8, 0.4, 1.1);
}
/** Een klein torentje met een klok op het dak van de zaal. */
function spitsje(w: Werk, x: number, y: number, h: number) { const t = w.vast; t.langs(x, y, 0, 0.15).verf(EIK, H.balk); for (const a of [-0.6, 0.6]) for (const b of [-0.6, 0.6]) t.blok(a - 0.09, h - 1.4, b - 0.09, a + 0.09, h + 2, b + 0.09, 'ob'); t.verf(LEI, MAT.lei).ring(0, 0, 1.15, 1.1, h - 1.6, h + 0.2, 4); spits(t, 0, 0, 1.25, h + 2, { h: 3.4 }, 4); t.verf([120, 96, 60], MAT.glans).romp([[h + 0.8, 0.34, 0.34], [h + 1.1, 0.24, 0.24], [h + 1.5, 0.12, 0.12]], 9); }
