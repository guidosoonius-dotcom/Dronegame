// De vier acties van het spel. Kantelen, duimen en toetsen vullen allemaal ditzelfde lijstje.
export interface Acties {
  bocht: number; // -1 links, 1 rechts
  hoogte: number; // -1 dalen, 1 klimmen
  gas: number; // 0 tot 1
  rem: number; // 0 tot 1
  rol: number | null; // echte helling van het toestel in radialen, rechtsom positief; null bij duimen en toetsen
  vlot: number; // hoe snel de drone deze invoer volgt, per seconde
}

export const nieuweActies = (vlot: number): Acties => ({ bocht: 0, hoogte: 0, gas: 0, rem: 0, rol: null, vlot });
