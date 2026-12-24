// Van de Goudse gevels gebruikt Amstelveen alleen het vaste toeval per nummer.
export const kans = (nr: number, k: number) => { let h = Math.imul(nr + 1, 374761393) ^ Math.imul(k + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
