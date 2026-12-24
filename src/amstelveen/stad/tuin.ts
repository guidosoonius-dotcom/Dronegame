// Bomen van Amstelveen: ook op de daktuinen en in de hoge plantenbakken van het voorplein.
/** Wat er in de bomenlijst bij de straal is opgeteld: duizend per soort (0 boom, 2 groene heester, 4 herfstkleur) en vijfduizend per trede van VOET. */
export const boomMaat = (v: number) => ({ soort: Math.floor((v % 5000) / 1000) + 10 * Math.floor(v / 5000), straal: (v % 1000) / 40 });
/** Hoe hoog de grond onder een boom ligt: de straat, het voorplein, de daktuin en het talud van de snelweg. */
export const VOET = [0, 3.1, 5.8, 3.4] as const;
export const boomCode = (straal: number, soort = 0, trede = 0) => Math.round(straal * 40) + 1000 * soort + 5000 * trede;
