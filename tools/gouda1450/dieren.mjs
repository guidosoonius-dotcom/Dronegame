// De dieren van 1450. Gebruik: node tools/stad/modellen.mjs WERKMAP src/gouda1450/stad/data tools/gouda1450/dieren.mjs
const poot = (h, z0 = 0) => (x, y, z) => (y < h ? (x > 0 === z > z0 ? 'pootA' : 'pootB') : null);
export default L => ({
  duif: L.duif, meeuw: L.meeuw, eend: L.eend, hond: L.hond, kat: L.kat, ballon: [L.ballon[0], 20, L.ballon[2]],
  varken: ['pig-base', 560, { deel: poot(0.3) }], paard: ['draft-horse-519160', 1150, { deel: poot(0.95, 0.1) }], kip: ['village-chicken-9ba715', 300],
});
