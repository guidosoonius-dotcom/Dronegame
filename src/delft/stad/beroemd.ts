// De gebouwen van Delft die met de hand gebouwd zijn, en wat er dan met het stadspand uit de kaart gebeurt.
import { VERF, type Icoon } from './icoon';
import { kantoor } from './kantoor';
import { oostpoort } from './oostpoort';
import { dynamohal, plein, studentenhuisNoord, studentenhuisZuid } from './terrein';
import { mariaVanJesse, sterrenwacht } from './torens';

export const ICONEN: Icoon[] = [
  { naam: 'Oud laboratorium', nr: 1275, jaar: 1903, bij: [221.4, -244.9], verf: VERF.school, alles: true, bouw: (k, los) => { kantoor(k, los); plein(k, los); } },
  { naam: 'Dynamohal', nr: 133, jaar: 1902, bij: [184, -286.1], verf: VERF.hal, alles: true, bouw: dynamohal },
  { naam: 'Studentenhuis', nr: 2600, jaar: 2016, bij: [268, -182.2], verf: VERF.corten, alles: true, bouw: studentenhuisNoord },
  { naam: 'Studentenhuis, zuidkant', nr: 2601, jaar: 2017, bij: [289.4, -226], verf: VERF.corten, alles: true, bouw: studentenhuisZuid },
  { naam: 'Oostpoort', nr: 2545, jaar: 1400, bij: [318.4, 130.2], verf: VERF.school, alles: true, bouw: oostpoort },
  { naam: 'Maria van Jesse', nr: 2309, jaar: 1882, bij: [-212.1, 215], verf: VERF.kerk, alles: true, bouw: mariaVanJesse },
  { naam: 'Sterrenwacht', nr: 2427, jaar: 1894, bij: [312.6, -131.8], verf: VERF.school, rond: { p: [307.8, -133.8], r: 4.9, y: 22.6 }, bouw: sterrenwacht },
];
/** Vlakken die platter moeten: in Delft niet nodig. */
export function druk(_nr: number, _pos: Float32Array, _van: number, _tot: number) {}
