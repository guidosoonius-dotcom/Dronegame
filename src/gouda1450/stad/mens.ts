// De bewegingen en de spullen van de mensen van 1450 (tools/gouda1450/volk.py). Wat een mens is, blijft zoals in het Gouda van nu.
export { TRAP, type Kijker, type Mens, type Stof } from '../../stad/mens';

/** Zelfde volgorde als KLIPS in tools/gouda1450/volk.py. Fietsen bestonden nog niet. */
export const KLIP = { wandel: 0, slenter: 1, loop: 2, ren: 3, praat: 4, klets: 5, kijk: 6, zwaai: 7, dans: 8, zit: 9, kruis: 10, wijs: 11, zak: 12, juk: 13, mand: 14, hak: 15, metsel: 16, duw: 17, draai: 18, stok: 19, bidt: 20, veeg: 21, slok: 22, tred: 23, fiets: -1, wacht: -1, stuurt: -1 } as const;
/** Wat iemand vasthoudt. */
export const BIJ = { zak: 0, juk: 1, mand: 2, hamer: 3, troffel: 4, kruiwagen: 5, bezem: 6, stok: 7, wandelstok: 8, marot: 9, kroes: 10 } as const;
