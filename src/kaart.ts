/** Het stuk van de wereld dat uit de kaart komt: waar het begint in meters oost en noord, en hoe lang het is. Alles wat op de grond getekend wordt, zoekt hierin op. */
export const KAART = { x: -396, y: -490, maat: 1020 };
/** Zoveel vakjes telt het lichtvolume en zoveel beeldpunten de grondkaart, over de hele kaart. */
export const FIJN = { licht: 510, grond: 2560 };
/** Hoe breed de stukken zijn waarin de huizen getekend worden, en vanaf hoeveel meter de kleine onderdelen een grovere uitgave krijgen (0: nooit). `water`: hoe groot het watervlak is, als dat verder reikt dan de kaart. Op een grote kaart scheelt dat de helft van het werk. In Gouda past de hele Markt nog binnen die afstand als je vanaf de Sint-Jan kijkt. */
export const TEGELS: { huis: number; ver: number; water?: number } = { huis: 90, ver: 180 };
