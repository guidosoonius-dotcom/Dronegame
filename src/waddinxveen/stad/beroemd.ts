// De gebouwen van Waddinxveen die met de hand gebouwd zijn, en wat er dan met het stadspand uit de kaart gebeurt.
import { bandenhuis } from './bandenhuis';
import { wilgenhuis } from './wilgenhuis';
import { brugwegrij } from './brugwegrij';
import { buren } from './brugwegburen';
import nummers from './data/nummers.json';
import { gemeentehuis } from './gemeentehuis';
import { gouweplein } from './gouweplein';
import { HUIZEN } from './huizen';
import { nesse } from './nesse';
import { villas } from './pastorie';
import { polder } from './polder';
import { oranjelaan } from './school';
import { thijssen } from './thijssen';
import { VERF, type Icoon } from './icoon';
import { zuidkade } from './zuidkade';

const N = nummers as Record<string, number>;
export const ICONEN: Icoon[] = [
  { naam: 'Brugwachtershuisje', nr: N.brugwachter, jaar: 1936, bij: [213.7, 157.2], verf: VERF.wit, alles: true },
  { naam: 'Herenhuis aan de Zuidkade', nr: N['zuidkade 10'], jaar: 1843, bij: [163, 66.8], verf: VERF.wit, alles: true },
  { naam: 'School De Stuurman', nr: N.school, jaar: 1922, bij: [73, 384], verf: VERF.bruinGrijs, alles: true, bouw: oranjelaan },
  { naam: 'Oranjelaan 1', nr: N.meesterswoning, jaar: 1922, bij: [111, 392], verf: VERF.bruinGrijs, alles: true },
  { naam: 'Huis met de gele banden', nr: N['brugweg 40'], jaar: 1930, bij: [406, 181], verf: VERF.kerk, alles: true, bouw: bandenhuis },
  { naam: 'Crème huis aan de Brugweg', nr: N['brugweg 36'], jaar: 1930, bij: [394.5, 180.5], verf: VERF.wit, alles: true, bouw: buren },
  { naam: 'Gemeentehuis', nr: N.gemeentehuis, jaar: 2004, bij: [-100, 206], verf: VERF.blok, alles: true, bouw: gemeentehuis },
  { naam: 'De Kroon', nr: N['de kroon'], jaar: 2014, bij: [-364, -61], verf: VERF.wit, alles: true, bouw: gouweplein },
  { naam: 'Woonblok met de kantelen', nr: N.kantelenblok, jaar: 2014, bij: [-386, -68], verf: VERF.rood, alles: true },
  { naam: 'Bruin huis aan de Brugweg', nr: N['brugweg 42'], jaar: 1909, bij: [412.5, 181.5], verf: VERF.bruin, alles: true },
  { naam: 'Theo Thijssenschool', nr: N['theo thijssen'], jaar: 1926, bij: [55, 236], verf: VERF.bruinGrijs, alles: true, bouw: thijssen },
  { naam: 'Oude pastorie', nr: N.pastorie, jaar: 1914, bij: [-83, 262], verf: VERF.wit, alles: true, bouw: villas },
  { naam: 'Landhuis Sonnevanck', nr: N.sonnevanck, jaar: 1920, bij: [-66, 257], verf: VERF.wit, alles: true },
  { naam: 'Herenhuis aan de Nesse', nr: N.nesse, jaar: 1870, bij: [176, 233], verf: VERF.wit, alles: true, bouw: nesse },
  { naam: 'Lijstgevel aan de Nesse', nr: N['nesse 18'], jaar: 1870, bij: [177, 245.5], verf: VERF.roodPan, alles: true },
  { naam: 'Remonstrantse kerk', nr: N['remonstrantse kerk'], jaar: 1835, bij: [94, -362], verf: VERF.bruinGrijs, alles: true, bouw: zuidkade },
  { naam: 'Zuidkade 33', nr: N['zuidkade 33'], jaar: 1913, bij: [135, -98.7], verf: VERF.roodPan, alles: true },
  { naam: 'Zuidkade 34', nr: N['zuidkade 34'], jaar: 1913, bij: [136, -92.3], verf: VERF.roodPan, alles: true },
  { naam: 'De Eendracht', nr: N.eendracht, jaar: 1907, bij: [270.6, 187], verf: VERF.wit, alles: true, bouw: brugwegrij },
  { naam: 'Gekleurd huis aan de Brugweg', nr: N['brugweg 19'], jaar: 1910, bij: [313, 154.5], verf: VERF.roodPan, alles: true },
  { naam: 'Tweelinghuis aan de Brugweg', nr: N['brugweg 21'], jaar: 1910, bij: [321.7, 154.5], verf: VERF.roodPan, alles: true },
  { naam: 'Huis met de treurwilg', nr: N.wilgenhuis, jaar: 1930, bij: [721, 206], verf: VERF.bruin, alles: true, bouw: wilgenhuis },
  { naam: 'Huis achter de beuk', nr: N['huis achter de beuk'], jaar: 1970, bij: [119.5, 406], verf: VERF.geelPan, kaal: () => true },
  { naam: 'Garage bij de treurwilg', nr: N['wilgenhuis garage'], jaar: 1930, bij: [709.8, 211], verf: VERF.wit, alles: true },
  { naam: 'Villa De Stoof', nr: N['de stoof'], jaar: 1934, bij: [698, 206], verf: VERF.wit, alles: true },
  { naam: 'Gemaal Van der Breggen', nr: N.gemaal, jaar: 1934, bij: [-343, -476], verf: VERF.roodPan, alles: true, bouw: polder },
  { naam: 'Boerderij aan de Kanaaldijk', nr: N['kanaaldijk 6'], jaar: 1850, bij: [-242.8, -391], verf: VERF.wit, alles: true },
  { naam: 'Mansardehuis', nr: N.trooststraat, jaar: 1928, bij: [-62, -661.6], verf: VERF.roodPan, alles: true },
  ...HUIZEN, // de gewone huizen langs de routes, elk naar zijn eigen gevel
];
export function druk(_nr: number, _pos: Float32Array, _van: number, _tot: number) {}
