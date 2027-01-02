// De bewegingen en de spullen van de mensen van 1670 (tools/gouda1670/volk.py): alles van 1450, en daarna het werk van nu. Wat een mens is, blijft zoals in het Gouda van nu.
export { TRAP, type Kijker, type Mens, type Stof } from '../../stad/mens';

/** Zelfde volgorde als KLIPS in tools/gouda1670/volk.py; de laatste vier zijn van het paard en de koe (vee.py). */
export const KLIP = { wandel: 0, slenter: 1, loop: 2, ren: 3, praat: 4, klets: 5, kijk: 6, zwaai: 7, dans: 8, zit: 9, kruis: 10, wijs: 11, zak: 12, juk: 13, mand: 14, hak: 15, metsel: 16, duw: 17, draai: 18, stok: 19, bidt: 20, veeg: 21, slok: 22, tred: 23, rol: 24, draag: 25, schep: 26, kniel: 27, rook: 28, hijs: 29, schrijf: 30, sjouw: 31, buk: 32, hoepel: 33, stap: 34, sta: 35, graas: 36, koestap: 37, fiets: -1, wacht: -1, stuurt: -1 } as const;
/** Wat iemand vasthoudt. */
export const BIJ = { zak: 0, juk: 1, mand: 2, hamer: 3, troffel: 4, kruiwagen: 5, bezem: 6, stok: 7, wandelstok: 8, marot: 9, kroes: 10, schop: 11, pijp: 12, kaas: 13, bord: 14, baar: 15, hoepel: 16, tuig: 17, jaagtuig: 18, halster: 19 } as const;
