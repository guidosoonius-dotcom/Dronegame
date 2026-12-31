// Bomen van 1450. Soort in de duizendtallen van de straal, zoals tools/gouda1450/bak.py ze plant: 1 tot en met 3 fruitboom, 4 wilg, 5 els of populier, 6 linde op het kerkhof.
export const boomMaat = (v: number) => ({ soort: 0, straal: (v % 1000) / 40 });
