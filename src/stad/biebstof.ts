// Waar in de bibliotheek van de Chocoladefabriek iets van gemaakt is. De vormen (biebwerk.ts, kruim.ts) schrijven zo'n nummer in de vierde kleur, de shader (src/beeld/shaders/bieb.ts) maakt er hout, staal, boeken of glas van.

/** Stoffen binnen. Bij `fles` staat in rood welke plank het is en in groen hoe hoog die ligt (per 2 cm); bij `krijt` in rood en groen de plek op het bord, en in blauw hoe breed het is en welke krabbels erop staan. */
export const BM = { verf: 0, muur: 1, vloer: 2, plafond: 3, balk: 4, kolom: 5, eiken: 6, staal: 7, zink: 8, boek: 9, lamp: 10, stof: 11, tegel: 12, osb: 13, container: 14, vilt: 15, omslag: 16, bord: 17, blad: 18, buiten: 19, gordijn: 20, krijt: 21, fles: 22, brood: 23 } as const;
/** Glas: de ruiten in de gevel, en de wanden binnen. */
export const GM = { ruit: 0, wand: 1, kamer: 2 } as const;
