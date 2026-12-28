// De oostkant van de Kleiweg: voor de kaart één pand van zeventig meter, in het echt een rij van zeven verschillende gevels.
// Breedtes, hoogtes en de plek van de ramen zijn opgemeten op schuine luchtfoto's. De winkels en hun namen zijn verzonnen.
import { Matrix4 } from 'three';
import { MAT, type Bouwer, type Kleur } from './bouwer';
import { balk, binnen, dubbel, IJZER, kozijn, om, plak, schijfje, WIT, type Muur, type Punt } from './gevelhulp';
import type { Icoon } from './icoon';
import { banden, BLOEMEN, BOEKEN, BROOD, CAFE, KAAS, kamer, KLEDING, pui, scherm, verdiepingen, type Pui, type Rij } from './marktpanden';

const LIJN: [Punt, Punt] = [[-3.42, 328.2], [1.75, 258.98]], BAK = MAT.baksteen, KOZIJN: Kleur = [58, 60, 62], LICHT: Kleur = [214, 206, 188];
type Doe = (w: number) => void;
/** Een stuk van de gevel, van x0 tot x1 en z naar voren; daarbinnen begint x weer bij nul. */
function deel(k: Bouwer, los: Bouwer, x0: number, x1: number, z: number, doe: Doe) { const m = new Matrix4().makeTranslation(x0, 0, z); binnen(k, ...LIJN, m, () => binnen(los, ...LIJN, m, () => doe(x1 - x0))); }
/** De zijkanten en de bovenkant van een gevel die boven de buren uitsteekt. */
const flanken = (k: Bouwer, w: number, y: number, S: Muur, diep = 0.5) => k.verf(...S).blok(0, 0, -diep, w, y, 0, 'vao');
/** Geveltop met dikte en een lichte afdekking langs de schuine kanten. `helft` loopt van de voet naar de top. */
function top(k: Bouwer, c: number, helft: [number, number][], S: Muur, rand: Kleur, d = 0.13, uit = 0.1) {
  k.verf(...S); plak(k, dubbel(c, helft), -0.36, 0, [c, helft[0][1] + 0.05]); k.verf(rand, MAT.steen);
  for (let i = 1; i < helft.length; i++) { const [a, y] = helft[i - 1], [b, h] = helft[i]; if (Math.abs(a - b) < 0.02) continue; balk(k, c + a, y, c + b, h, d, -0.4, uit); balk(k, c - b, h, c - a, y, d, -0.4, uit); }
}
const winkel = (k: Bouwer, los: Bouwer, x0: number, x1: number, z: number, p: Pui, waar: number) => deel(k, los, x0, x1, z, w => pui(k, w, p, waar));

function oostkant(k: Bouwer, los: Bouwer) {
  // bruine baksteen onder een flauwe punt, met vijf smalle ramen
  deel(k, los, -0.6, 9.4, 0.08, w => {
    const S: Muur = [[132, 104, 86], BAK], r: Rij = { x: [2, 3.7, 5.4, 7.1, 8.7], b: 1.06, y: 5.62, h: 2.95, kol: 1, rij: [-0.72] }; flanken(k, w, 9.6, S); verdiepingen(k, w, 4.7, 9.6, S, [r], 0.18); k.verf(...S).vlak([0, 0, 0], [1.2, 0, 0], [1.2, 4.7, 0], [0, 4.7, 0]).vlak([w - 0.72, 0, 0], [w, 0, 0], [w, 4.7, 0], [w - 0.72, 4.7, 0]).blok(1.18, 0, -0.3, 1.2, 4.7, 0, 'valob').blok(w - 0.72, 0, -0.3, w - 0.7, 4.7, 0, 'varob');
    k.verf(...S); plak(k, [[0, 9.58], [w, 9.58], [w, 9.72], [w / 2, 10.42], [0, 9.72]], -0.5, 0, [w / 2, 9.7]); k.verf(WIT); balk(k, -0.12, 9.68, w / 2, 10.4, 0.3, -0.6, 0.24); balk(k, w / 2, 10.4, w + 0.12, 9.68, 0.3, -0.6, 0.24); los.verf(LICHT, MAT.steen); for (const x of r.x) los.blok(x - 0.62, 5.5, 0, x + 0.62, 5.62, 0.1, 'a');
  });
  winkel(k, los, 0.6, 8.68, 0.08, { h: 4.7, vak: [2.2, 2.2, 1.3, 2.2, 2.2], deur: 2, kleur: [44, 50, 58], stijl: [32, 36, 42], naam: 'SCHOENEN', letters: [240, 234, 216], licht: 0.8, fries: 0.8, plint: [40, 44, 50] }, KLEDING);
  // wit stucwerk met ramen per twee
  deel(k, los, 9.4, 23.2, 0, w => {
    const S: Muur = [[232, 228, 218], MAT.pleister], r: Rij = { x: [2.05, 3.75, 7.05, 8.75, 12], b: 1.1, y: 5.22, h: 3.6, kol: 1, rij: [-0.58], hout: KOZIJN }; flanken(k, w, 9, S); verdiepingen(k, w, 4.6, 9, S, [r], 0.2); k.verf([244, 242, 236]).blok(-0.02, 8.98, -0.5, w + 0.02, 9.22, 0.16, 'a').verf([196, 192, 182], MAT.steen).blok(0, 4.55, -0.1, w, 4.72, 0.1, 'a');
    los.verf([206, 200, 188], MAT.steen); for (const x of [2.9, 7.9, 12]) { const b = x === 12 ? 0.68 : 1.54; los.blok(x - b, 5.08, 0, x + b, 5.22, 0.09, 'a'); }
  });
  winkel(k, los, 9.4, 16.3, 0, { h: 4.6, vak: [2, 1.3, 2, 2], deur: 1, kleur: [186, 184, 176], stijl: [92, 96, 98], naam: 'BOEKEN', letters: [44, 74, 66], licht: 0.7, fries: 0.75, plint: [150, 148, 142] }, BOEKEN);
  winkel(k, los, 16.3, 23.2, 0, { h: 4.6, vak: [2.4, 2.4, 1.3], deur: 2, kleur: [60, 98, 92], stijl: [50, 84, 80], naam: 'THEEWINKEL', letters: [238, 226, 190], licht: 0.7, fries: 0.75 }, BROOD); deel(k, los, 16.3, 23.2, 0, w => scherm(los, 0.1, w - 0.1, 3.72, 1.1, 0.5, [196, 74, 58]));
  // een smal pand van natuursteen met een gezwenkte top en een rond venster
  deel(k, los, 23.2, 29.4, 0.12, w => {
    const S: Muur = [[176, 164, 142], MAT.steen], D: Kleur = [204, 194, 170], c = w / 2, r: Rij = { x: [1.24, c, w - 1.24], b: 1.14, y: 5.72, h: 3.2, boog: 0.22, kol: 2, rij: [-0.68], hout: [70, 62, 54], rand: D, dik: 0.11, sluit: true }; flanken(k, w, 9.6, S); verdiepingen(k, w, 4.4, 9.6, S, [r], 0.24);
    k.verf(D, MAT.steen).blok(-0.05, 9.42, -0.42, w + 0.05, 9.62, 0.2, 'a').blok(-0.04, 4.36, 0, w + 0.04, 4.56, 0.18, 'a'); top(k, c, [[c, 9.6], [c - 0.05, 9.98], [c - 0.9, 10.16], [c - 1.4, 10.62], [c - 1.56, 11.5], [c - 1.92, 12.2], [c - 2.5, 12.66], [0, 12.86]], S, D, 0.14, 0.12);
    los.verf(D, MAT.steen); schijfje(los, c, 11.05, 0.66, 0, 0.07, 18); los.verf([44, 50, 58], MAT.ruit).rondel(c, 11.05, 0.076, 0.48, 18).verf(D, MAT.steen).blok(c - 0.03, 10.57, 0.07, c + 0.03, 11.53, 0.1, 'aob').blok(c - 0.48, 11.02, 0.07, c + 0.48, 11.08, 0.1, 'alr').ring(c, -0.14, 0.2, 0.16, 12.96, 13.1, 8).ring(c, -0.14, 0.17, 0.02, 13.1, 13.44, 8); for (const s of [-1, 1]) los.ring(c + s * (c - 0.3), -0.14, 0.17, 0.2, 9.98, 10.14, 8).ring(c + s * (c - 0.3), -0.14, 0.16, 0.02, 10.14, 10.5, 8);
    for (const x of [0.32, 2.17, w - 2.17, w - 0.32]) los.blok(x - 0.16, 4.56, 0, x + 0.16, 9.42, 0.06, 'aob');
  });
  winkel(k, los, 23.2, 29.4, 0.12, { h: 4.4, vak: [2, 1.2, 2], deur: 1, kleur: [58, 40, 34], stijl: [46, 30, 26], naam: 'IJSSALON', licht: 0.6, fries: 0.7, ruitjes: 3 }, CAFE);
  // donkerrode baksteen, met drie topjes voor een leien dak
  deel(k, los, 29.4, 38.8, 0.04, w => {
    const S: Muur = [[128, 62, 50], BAK], X = [1.9, 4.8, 7.7], r: Rij = { x: X, b: 1.12, y: 5.9, h: 3.5, boog: 0.3, kol: 2, rij: [-0.42], rand: LICHT, dik: 0.09 }; flanken(k, w, 10, S); verdiepingen(k, w, 4.9, 10, S, [r], 0.22); banden(los, w, [5.4, 7.2, 8.7], 0.16, LICHT, [...X.map(x => ({ x, b: 1.12, onder: 5.9, top: 9.4 }))], 0.14);
    k.verf([70, 74, 82], MAT.lei).vlak([0, 10, 0.12], [w, 10, 0.12], [w, 11.6, -1.5], [0, 11.6, -1.5]).drie([w, 10, 0.12], [w, 10, -1.5], [w, 11.6, -1.5]).drie([0, 10, -1.5], [0, 10, 0.12], [0, 11.6, -1.5]).verf([62, 58, 52]).blok(0, 9.86, 0, w, 10.02, 0.2, 'a');
    for (const x of X) { const g = { x, b: 0.86, onder: 10.32, top: 11.56, boog: 0.43, rond: true, kruis: false, leeg: true }; top(k, x, [[1.18, 9.7], [1.18, 10.5], [0.86, 10.6], [0.86, 11.35], [0.5, 11.5], [0.5, 12.2], [0, 12.62]], S, LICHT, 0.12, 0.1); k.verf(...S).blok(x - 1.18, 9.9, -1.4, x + 1.18, 10.5, -0.36, 'vao'); binnen(los, ...LIJN, new Matrix4().makeTranslation(29.4, 0, 0.055), () => { kamer(los, g, 0); kozijn(los, g, 0.004, WIT, 2, [-0.6], 0.06); los.verf(LICHT, MAT.steen); om(los, g, 0.1, 0.05, false); los.blok(x - 0.6, 10.2, 0, x + 0.6, 10.32, 0.1, 'a'); }); }
  });
  winkel(k, los, 29.4, 38.8, 0.04, { h: 4.9, vak: [2.2, 2.2, 1.3, 2.2], deur: 2, kleur: [40, 32, 30], stijl: [30, 24, 22], naam: 'DELICATESSEN', licht: 0.9, fries: 0.8, ruitjes: 2 }, KAAS);
  // een wit warenhuis van twee verdiepingen, met een breed fries
  deel(k, los, 38.8, 50.2, 0.1, w => {
    const S: Muur = [[238, 238, 234], MAT.pleister], X = [1.7, 3.7, 5.7, 7.7, 9.7], r: Rij[] = [{ x: X, b: 1.1, y: 5.26, h: 2.94, kol: 2, rij: [-0.7], hout: KOZIJN }, { x: X, b: 1.1, y: 9.36, h: 2.56, kol: 2, rij: [], hout: KOZIJN }]; flanken(k, w, 12.5, S, 1.2); verdiepingen(k, w, 4.8, 12.5, S, r, 0.24);
    k.verf([228, 226, 218], MAT.steen).blok(-0.06, 12.34, -1.24, w + 0.06, 12.62, 0.26, 'a').blok(-0.02, 12.02, -0.1, w + 0.02, 12.1, 0.08, 'a').blok(-0.02, 8.62, -0.1, w + 0.02, 8.78, 0.1, 'a'); los.verf([222, 220, 212], MAT.steen); for (const x of [0.36, 2.7, 4.7, 6.7, 8.7, w - 0.36]) los.blok(x - 0.2, 4.86, 0, x + 0.2, 8.62, 0.05, 'aob').blok(x - 0.2, 8.78, 0, x + 0.2, 12.02, 0.05, 'aob'); for (const x of X) los.blok(x - 0.66, 5.14, 0, x + 0.66, 5.26, 0.1, 'a').blok(x - 0.66, 9.24, 0, x + 0.66, 9.36, 0.1, 'a');
  });
  winkel(k, los, 38.8, 50.2, 0.1, { h: 4.8, vak: [2, 2, 1.5, 2, 2], deur: 2, kleur: [186, 180, 166], stijl: [120, 112, 98], naam: 'WARENHUIS', letters: [60, 54, 48], licht: 0.7, fries: 0.85, plint: [140, 134, 122] }, KLEDING);
  // roodbruine penanten met vijf spitse topjes
  deel(k, los, 50.2, 59.9, 0, w => {
    const S: Muur = [[140, 96, 76], BAK], X = [1.12, 2.98, 4.85, 6.72, 8.58], r: Rij = { x: X, b: 1.2, y: 5.6, h: 2.75, boog: 0.36, kol: 2, rij: [-0.66] }; flanken(k, w, 9, S); verdiepingen(k, w, 4.9, 9, S, [r], 0.22); los.verf([156, 110, 88], BAK); for (const x of [0.2, 2.05, 3.915, 5.785, 7.65, w - 0.2]) los.blok(x - 0.2, 4.9, 0, x + 0.2, 9, 0.1, 'aob');
    for (const x of X) { top(k, x, [[0.93, 8.98], [0.93, 9.3], [0, 11.25]], S, LICHT, 0.12, 0.12); los.verf(LICHT, MAT.steen); schijfje(los, x, 9.75, 0.3, 0, 0.05, 12); los.verf([44, 50, 58], MAT.ruit).rondel(x, 9.75, 0.056, 0.2, 12); los.verf(LICHT, MAT.steen); om(los, { x, b: 1.2, onder: 5.6, top: 8.35, boog: 0.36 }, 0.09, 0.05, false); los.blok(x - 0.68, 5.48, 0, x + 0.68, 5.6, 0.1, 'a'); }
  });
  winkel(k, los, 50.2, 59.9, 0, { h: 4.9, vak: [2, 1.3, 2, 2], deur: 1, kleur: [92, 44, 40], stijl: [74, 34, 32], naam: 'BLOEM EN PLANT', letters: [240, 226, 196], licht: 0.7, fries: 0.8, ruitjes: 1.5 }, BLOEMEN);
  // laag en licht: een brede lijst boven een rij kleine ramen
  deel(k, los, 59.9, 69.41, 0.05, w => {
    const S: Muur = [[204, 200, 192], MAT.pleister], C: Kleur = [230, 212, 182], r: Rij = { x: [0.9, 2.45, 4, 5.55, 7.1, 8.62], b: 1.16, y: 5.4, h: 1.3, kol: 1, rij: [], hout: KOZIJN }; flanken(k, w, 8.7, S); verdiepingen(k, w, 4.5, 6.86, S, [r], 0.16); k.verf(C, MAT.steen).blok(-0.02, 6.84, -0.1, w + 0.02, 8.42, 0.14, 'a').verf([244, 242, 236]).blok(-0.05, 8.42, -0.5, w + 0.05, 8.72, 0.24, 'a').verf(IJZER, MAT.glans); los.verf([210, 190, 158], MAT.steen); for (let i = 1; i < 9; i++) los.blok((w * i) / 9 - 0.03, 6.9, 0.14, (w * i) / 9 + 0.03, 8.42, 0.17, 'aob');
  });
  winkel(k, los, 59.9, 69.41, 0.05, { h: 4.5, vak: [2, 2, 1.3, 2], deur: 2, kleur: [48, 84, 118], stijl: [38, 68, 98], naam: 'LUNCHROOM', letters: [246, 240, 224], licht: 0.7, fries: 0.75 }, CAFE); deel(k, los, 59.9, 69.41, 0.05, w => scherm(los, 0.1, w - 0.1, 3.64, 1.2, 0.5, [232, 222, 198]));
}

export const KLEIWEG: Icoon[] = [{ naam: 'Kleiweg, oostkant', nr: 1460, jaar: 1984, bij: [20, 310], verf: 15, weg: [LIJN], winkel: true, bouw: oostkant }];
