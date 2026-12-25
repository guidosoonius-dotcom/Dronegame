// De vijf routes door Delft, elk een ronde die eindigt waar hij begint, met drie opdrachten.
// Meters oost, noord en hoog ten opzichte van RD (84750, 447300). In three.js is dat (x, z, -y).
import { baan, type Baan as Basis } from '../baan';
import { zeg } from '../taal';

export type BaanId = 'kanaalweg';
export const KORT: Record<BaanId, string> = { kanaalweg: 'Kanaalweg' };
export type Baan = Basis<BaanId>;

export const BANEN: Baan[] = [
  baan({
    id: 'kanaalweg', naam: 'Kanaalweg', wat: zeg('Een ronde om het oude laboratorium', 'A lap of the old laboratory'), zwaar: zeg('Rustig', 'Easy'), piloot: { x: 262, y: -240, kijkt: 2.6 }, klim: 3.4,
    punten: [[256, -238, 4], [240, -250, 8], [232, -275, 12], [210, -300, 14], [180, -300, 14], [168, -270, 14], [165, -240, 14], [180, -215, 14], [215, -190, 14], [260, -165, 14], [290, -170, 14], [280, -205, 24]],
    terug: [[268, -225, 12]],
    haltes: [['Oud laboratorium', 240, -250], ['Je piloot', 256, -238]],
    opdrachten: [{ soort: 'iconen', tekst: zeg('Film het Oud laboratorium', 'Film the Old Laboratory'), doel: { wat: 'iconen', namen: ['Oud laboratorium'] } }, { soort: 'precies', tekst: zeg('Scheer 60 meter vlak langs de gevels', 'Skim the walls for 60 metres'), doel: { wat: 'rakel', meters: 60, binnen: 1.5 } }, { soort: 'film', tekst: zeg('Klim', 'Climb'), merk: zeg('Stijg op', 'Climb'), doel: { wat: 'kraan', toon: 'Oud laboratorium', van: 5, tot: 14, sec: 9 } }],
  }),
];
export const baanVan = (id: string | undefined): Baan => BANEN.find(b => b.id === id) ?? BANEN[0];
