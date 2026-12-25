// Wat elke stad over een mens moet weten: wie het is, wat hij doet, wat hij vasthoudt en waar. src/beeld/volk.ts tekent ze; wie er rondloopt staat per stad in stad/volk.ts.
/** De bewegingen. De eerste veertien kent elke stad; de rest komt uit tools/stad/volk.py. */
export const KLIP = { wandel: 0, slenter: 1, loop: 2, app: 3, ren: 4, praat: 5, klets: 6, bel: 7, kijk: 8, zwaai: 9, dans: 10, zit: 11, fiets: 12, wacht: 13,
  juich: 14, huppel: 15, drink: 16, slok: 17, draag: 18, rol: 19, zender: 20, duw: 21, trek: 22, blad: 23, tas: 24, ballon: 25, foto: 26, schilder: 27, veeg: 28, zeem: 29, trekzak: 30, vis: 31, lees: 32, zitzwaai: 33, schaats: 34, slee: 35, vaar: 36, proost: 37, vaarzwaai: 38, stuurt: 39 } as const;
/** Wat iemand vast kan houden, of op zijn hoofd heeft. `niets` is voor wie alleen in de ene stijl iets bij zich heeft. */
export const BIJ = { zitje: 0, zender: 1, blad: 2, plank: 3, rollator: 4, penseel: 5, trekker: 6, beker: 7, glas: 8, tas: 9, ballon: 10, toestel: 11, telefoon: 12, bezem: 13, trekzak: 14, krant: 15, schaatsen: 16, muts: 17, trekkermuts: 18, zendermuts: 19, krantmuts: 20, niets: 21 } as const;
/** Zoveel meter rijdt een fiets in één omwenteling van de trappers. */
export const TRAP = 4.7;
/** De kleur (in licht) die het bovenstuk krijgt; null is zoals hij gemaakt is. */
export type Stof = readonly [number, number, number] | null;
/** Iemand. `klok` is hoe ver hij in zijn beweging is: meters bij wie loopt, seconden bij wie staat, omwentelingen bij wie fietst. `mix`: hoeveel van de tweede beweging. `trap`: hoeveel meter iemand gefietst heeft, of -1 zonder fiets.
 *  `bij`: wat hij vasthoudt (BIJ). `bak`: op een bakfiets. `weg`: nu even niet te zien. `binnen`: in een gebouw; dan alleen getekend als je daar binnenkijkt. `zweeft`: niet op de grond maar in een bakje, een mandje of op het water; dan valt er geen schaduw bij de voeten. */
export interface Mens { wie: number; stof: Stof; maat: number; x: number; h: number; z: number; w: number; klip: number; klok: number; klip2: number; klok2: number; mix: number; trap: number; lak: number; bij?: number; bak?: boolean; weg?: boolean; binnen?: boolean; zweeft?: boolean }
/** Waar de drone hangt: daar kijken mensen naar op. */
export interface Kijker { x: number; y: number; z: number }
