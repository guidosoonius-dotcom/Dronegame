/** Het stuk van de wereld dat uit de kaart komt: waar het begint in meters oost en noord, en hoe lang het is. Alles wat op de grond getekend wordt, zoekt hierin op. */
export const KAART = { x: -396, y: -388, maat: 816 };
/** Zoveel vakjes telt het lichtvolume en zoveel beeldpunten de grondkaart, over de hele kaart. */
export const FIJN = { licht: 408, grond: 2048 };
/** Hoe breed de stukken zijn waarin de huizen getekend worden, en vanaf hoeveel meter de kleine onderdelen een grovere uitgave krijgen (0: nooit). Op een grote kaart scheelt dat de helft van het werk. */
export const TEGELS = { huis: 90, ver: 0 };
