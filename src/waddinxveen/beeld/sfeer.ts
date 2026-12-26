// Het licht van Waddinxveen: onderweg gelijk aan Gouda, achter het menu staat de zon boven de torens van de hefbrug.
export * from '../../beeld/sfeer';
import * as gouds from '../../beeld/sfeer';

type Kleur = [number, number, number];
export const affiche: Record<gouds.Stijl, gouds.Sfeer> = {
  goud: { ...gouds.affiche.goud, richting: 250, hoogte: 10, belichting: 1.03, mist: [0.0008, 1.3, 0.012] as Kleur },
  pijpaarde: { ...gouds.affiche.pijpaarde, richting: 250, hoogte: 9, zon: [2.3, 1.2, 1.0], luchtK: [1.42, 1.4, 1.48], hemel: [0.23, 0.3, 0.55], hemelZ: [0.6, 0.42, 0.48], hemelS: [0.22, 0.26, 0.46], kaars: [3.6, 1.6, 0.47], belichting: 1.1, mist: [0.0011, 1.35, 0.008] },
};
