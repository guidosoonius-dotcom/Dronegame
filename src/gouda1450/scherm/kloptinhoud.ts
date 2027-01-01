// Wat er op het kaartje 'Klopt dit?' staat: per plek een beeld uit het spel naast een oude kaart of prent, en per onderdeel hoe zeker het is. De cijfers staan in beide beelden op dezelfde plek in de stad. Alles komt uit het Bronnenboek.
import { zeg } from '../../taal';
import { TEKEN } from '../spel/feiten';
import havenBron from './beeld/klopt/haven-bron.webp?url';
import havenSpel from './beeld/klopt/haven-spel.webp?url';
import marktBron from './beeld/klopt/markt-bron.webp?url';
import marktSpel from './beeld/klopt/markt-spel.webp?url';
import routeBron from './beeld/klopt/route-bron.webp?url';
import routeSpel from './beeld/klopt/route-spel.webp?url';
import sluisBron from './beeld/klopt/sluis-bron.webp?url';
import sluisSpel from './beeld/klopt/sluis-spel.webp?url';
import volkBron from './beeld/klopt/volk-bron.webp?url';
import volkSpel from './beeld/klopt/volk-spel.webp?url';

/** Een punt in een beeld, in procenten van links en van boven. */
export type Punt = [x: number, y: number];
export interface Deel { kop: string; teken: keyof typeof TEKEN; tekst: string; spel?: Punt; bron?: Punt }
/** `maat` is de maat van het beeld zelf; past het niet in zijn kader, dan zegt `y` welk stuk je ziet: 0 de bovenkant, 100 de onderkant. */
export interface Beeld { src: string; alt: string; maat: [breed: number, hoog: number]; y?: number }
export interface Plek { id: string; stop: string; kop: string; breed?: true; spel: Beeld; bron: Beeld & { naam: string; van: string; link: string }; delen: Deel[]; verschil: string }
const GEWOON: [number, number] = [1020, 680], KAART: [number, number] = [1200, 566], STROOK: [number, number] = [1400, 408];

export const PLEKKEN: Plek[] = [
  { id: 'route', stop: zeg('Route', 'Route'), kop: zeg('De stad klopt, de vlieglijn is van ons', 'The town is real, the flight line is ours'),
    spel: { src: routeSpel, maat: KAART, alt: zeg('Gouda in 1450 van boven, in het spel', 'Gouda in 1450 from above, in the game') },
    bron: { src: routeBron, maat: KAART, alt: zeg('Kaart van Gouda in 1450 met de vlucht als rode lijn', 'Map of Gouda in 1450 with the flight as a red line'), naam: zeg('Onze eigen kaart', 'Our own map'), van: zeg('Zelf getekend op kaartdata van Gouda Tijdmachine en Kadaster', 'Drawn by us from Gouda Tijdmachine and land registry data'), link: 'https://www.goudatijdmachine.nl/omeka/s/data/item-set/96671' },
    delen: [
      { kop: zeg('Haven en grachten', 'Harbour and canals'), teken: 'zeker', tekst: zeg('Ze liggen op hun plek en op maat.', 'They are in the right place and to scale.'), spel: [75, 76], bron: [62.5, 63] },
      { kop: zeg('Muur en poorten', 'Wall and gates'), teken: 'zeker', tekst: zeg('Plaats, dikte en bouwjaren zijn bekend.', 'Position, thickness and building years are known.'), spel: [33.5, 82], bron: [50, 79] },
      { kop: zeg('Erven', 'Plots'), teken: 'denk', tekst: zeg('761 erven, uit een lijst van rond 1390.', '761 plots, from a list of around 1390.'), spel: [44, 56], bron: [39.5, 52] },
      { kop: zeg('De vlieglijn', 'The flight line'), teken: 'eigen', tekst: zeg('Gekozen omdat hij spannend vliegt.', 'Chosen because it is exciting to fly.'), bron: [46, 90.5] }],
    verschil: zeg('● staat in een stuk uit die tijd of is opgegraven. ◐ is afgeleid, vaak uit een jongere kaart. ◇ weten we alleen van andere steden. ○ hebben we zelf gekozen.', '● is in a document of the time or was dug up. ◐ is deduced, often from a later map. ◇ we only know from other towns. ○ is our own choice.') },
  { id: 'haven', stop: zeg('IJssel', 'River'), kop: zeg('Aankomst vanaf de IJssel', 'Arriving from the IJssel'), breed: true,
    spel: { src: havenSpel, maat: STROOK, alt: zeg('Veerstal, havenmond en kasteel in het spel, vanaf de IJssel', 'Veerstal, harbour mouth and castle in the game, seen from the IJssel') },
    bron: { src: havenBron, maat: STROOK, alt: zeg('Oude gekleurde prent van hetzelfde stuk Gouda vanaf de IJssel', 'Old coloured print of the same part of Gouda from the IJssel'), naam: zeg('Prent van rond 1573', 'Print of around 1573'), van: zeg('Braun en Hogenberg, CC0, via Gouda Tijdmachine', 'Braun and Hogenberg, CC0, via Gouda Tijdmachine'), link: 'https://n2t.net/ark:/60537/b0cMo0' },
    delen: [
      { kop: zeg('Stadsmuur', 'Town wall'), teken: 'zeker', tekst: zeg('Aan deze kant, bij het Veerstal, van steen sinds 1445.', 'On this side, by the Veerstal, built in stone in 1445.'), spel: [8, 65], bron: [8, 62] },
      { kop: zeg('Havenmond', 'Harbour mouth'), teken: 'zeker', tekst: zeg('Ook de drijfboom en de ketting staan in rekeningen.', 'The floating boom and the chain are in the accounts too.'), spel: [50.5, 73], bron: [34, 80] },
      { kop: zeg('Kasteel', 'Castle'), teken: 'denk', tekst: zeg('Omtrek en zes torens op maat, het uiterlijk deels uit latere beelden.', 'Outline and six towers to scale, the look partly from later pictures.'), spel: [84, 52], bron: [76, 55] },
      { kop: zeg('Schepen', 'Ships'), teken: 'elders', tekst: zeg('De vorm komt uit Utrechtse boeken van 1430 en 1443.', 'Their shape comes from Utrecht books of 1430 and 1443.'), spel: [25.5, 82], bron: [52, 88] }],
    verschil: zeg('Zoek de verschillen: de prent is ruim 120 jaar jonger. De toren van de Sint-Jan was in 1450 een stuk lager.', 'Spot the difference: the print is over 120 years younger. In 1450 the tower of St John\'s was a good deal lower.') },
  { id: 'sluis', stop: zeg('Haven', 'Harbour'), kop: zeg('De Donkere Sluis en de stadskraan', 'The Donkere Sluis and the town crane'),
    spel: { src: sluisSpel, maat: GEWOON, y: 20, alt: zeg('De Haven met sluis, kraan en houten brug in het spel', 'The harbour with lock, crane and timber bridge in the game') },
    bron: { src: sluisBron, maat: GEWOON, y: 0, alt: zeg('Uitsnede van een oude kaart met dezelfde sluis, kraan en bruggen', 'Detail of an old map with the same lock, crane and bridges'), naam: zeg('Kaart van 1585', 'Map of 1585'), van: zeg('Streekarchief Midden-Holland, CC0', 'Streekarchief Midden-Holland, CC0'), link: 'https://n2t.net/ark:/60537/bqpo19' },
    delen: [
      { kop: zeg('Donkere Sluis', 'Donkere Sluis'), teken: 'denk', tekst: zeg('Van steen sinds 1442. De raderen vermoeden we.', 'Stone since 1442. The wheels are an inference.'), spel: [40, 36], bron: [15, 17] },
      { kop: zeg('Stadskraan', 'Town crane'), teken: 'zeker', tekst: zeg('Stond hier al in 1429.', 'Already stood here in 1429.'), spel: [68, 37], bron: [34, 20] },
      { kop: zeg('Houten bruggen', 'Timber bridges'), teken: 'zeker', tekst: zeg('In de rekeningen staat per jaar wat er hersteld is.', 'The accounts show what was repaired each year.'), spel: [45, 46], bron: [55, 45] },
      { kop: zeg('Voorgevels', 'House fronts'), teken: 'eigen', tekst: zeg('De breedte van elk huis klopt, de gevel kozen wij.', 'The width of each house is right, the front is our choice.'), spel: [54, 65], bron: [25, 57] }],
    verschil: zeg('Zoek de verschillen: in 1585 staan er hoge trapgevels van steen. In 1450 waren het lage houten huizen, met platte rode tegels op het dak.', 'Spot the difference: by 1585 there are tall stepped gables in brick. In 1450 these were low timber houses with flat red roof tiles.') },
  { id: 'markt', stop: zeg('Markt', 'Market'), kop: zeg('Het stadhuis in de steigers', 'The town hall in scaffolding'),
    spel: { src: marktSpel, maat: GEWOON, alt: zeg('Het stadhuis in aanbouw in het spel', 'The town hall under construction in the game') },
    bron: { src: marktBron, maat: GEWOON, y: 70, alt: zeg('Tekening van een bouwplaats rond een hoge toren, met een zittende vrouw ervoor', 'Drawing of a building site around a tall tower, with a seated woman in front'), naam: zeg('Tekening uit 1437', 'Drawing of 1437'), van: zeg('Jan van Eyck, De heilige Barbara, KMSKA Antwerpen, publiek domein', 'Jan van Eyck, Saint Barbara, KMSKA Antwerp, public domain'), link: 'https://commons.wikimedia.org/wiki/File:Jan_van_Eyck_011.jpg' },
    delen: [
      { kop: zeg('De bouw zelf', 'The building work'), teken: 'zeker', tekst: zeg('Steen, aantallen en namen staan in de bouwrekening.', 'Stone, quantities and names are in the building accounts.'), spel: [42, 57], bron: [30, 41] },
      { kop: zeg('Werk en steigers', 'Work and scaffolding'), teken: 'elders', tekst: zeg('Het hout is Gouds, de vorm komt uit andere steden.', 'The timber is from Gouda, the shape from other towns.'), spel: [66, 46], bron: [17, 69] },
      { kop: zeg('Kramen', 'Market stalls'), teken: 'denk', tekst: zeg('De volgorde kennen we van rond 1480.', 'We know their order from around 1480.'), spel: [94, 69] },
      { kop: zeg('Hoe ver het was', 'How far it had got'), teken: 'eigen', tekst: zeg('De rekening noemt dagen, maar geen maanden.', 'The accounts list days, but no months.'), spel: [56, 33] }],
    verschil: zeg('Let op: Van Eyck tekende geen Gouds gebouw, maar de toren van de heilige Barbara. Wel zie je hoe er in die jaren gebouwd werd.', 'Mind you: Van Eyck did not draw a Gouda building, but the tower of Saint Barbara. It does show how people built in those years.') },
  { id: 'volk', stop: zeg('Mensen', 'People'), kop: zeg('De mensen op de Markt', 'The people on the market square'),
    spel: { src: volkSpel, maat: GEWOON, y: 100, alt: zeg('Mensen in kleren van 1450 op de Markt in het spel', 'People in clothes of 1450 on the market square in the game') },
    bron: { src: volkBron, maat: GEWOON, y: 12, alt: zeg('Oude miniatuur van hertog Filips de Goede met edelen in kleurige kleren', 'Old miniature of Duke Philip the Good with nobles in colourful clothes'), naam: zeg('Miniatuur, rond 1450', 'Miniature, around 1450'), van: zeg('Nationaal Archief, 3.01.01, nr. 2149, publiek domein', 'Nationaal Archief, 3.01.01, no. 2149, public domain'), link: 'https://www.nationaalarchief.nl/onderzoeken/archief/3.01.01/invnr/2149' },
    delen: [
      { kop: zeg('Hoeden en kappen', 'Hats and hoods'), teken: 'elders', tekst: zeg('Gewone kleren kennen we uit Utrechtse boeken.', 'Ordinary clothes we know from Utrecht books.'), spel: [35, 55], bron: [47, 37] },
      { kop: zeg('Kleuren', 'Colours'), teken: 'zeker', tekst: zeg('Ze staan in de Goudse regels voor laken.', 'They are in Gouda\'s own rules for woollen cloth.'), spel: [9, 76], bron: [17, 44] },
      { kop: zeg('De buren', 'The neighbours'), teken: 'zeker', tekst: zeg('Van ruim twintig huizen kennen we een bewoner, een vak of een buur.', 'For over twenty houses we know a resident, a trade or a neighbour.'), spel: [58, 41] },
      { kop: zeg('Wie wat draagt', 'Who wears what'), teken: 'eigen', tekst: zeg('En ook waar iedereen staat en loopt.', 'And where everyone stands and walks as well.'), spel: [47, 70] }],
    verschil: zeg('Dit is hoge adel, geen bakker. De man met de groene kaproen is volgens onderzoeker Ibelings de slotvoogd van Gouda.', 'These are high nobles, not bakers. According to the researcher Ibelings, the man in the green hood is the castellan of Gouda.') },
];

export const SLOT = {
  stop: zeg('Bronnen', 'Sources'), kop: zeg('Wat we zelf kozen', 'What we chose ourselves'), uitleg: zeg('Hier geeft geen enkele bron de doorslag.', 'No source settles these points.'),
  keuzes: [zeg('De lage spits van de Sint-Jan', 'The low spire of St John\'s'), zeg('Hoe ver het stadhuis was', 'How far the town hall had got'), zeg('Waar loods en stenen op de Markt lagen', 'Where the shed and the stone lay on the square'), zeg('De voorgevel van elk los huis', 'The front of each single house'), zeg('Wie welke kleur draagt', 'Who wears which colour'), zeg('Hoe hoog het water stond', 'How high the water stood'), zeg('Waar elke mesthoop ligt en wat er onderweg gebeurt', 'Where each dung heap lies and what happens on the way')],
  bronkop: zeg('Zelf nazoeken', 'Look it up yourself'),
  bronnen: [
    [zeg('Stadsrekening van 1448', 'Town accounts of 1448'), zeg('wat de stad uitgaf, post voor post', 'what the town spent, item by item'), 'https://n2t.net/ark:/60537/b051jhx'],
    [zeg('Bouwrekening van het stadhuis, 1450', 'Building accounts of the town hall, 1450'), zeg('steen, loon en namen', 'stone, wages and names'), 'https://www.diegoude.nl/publicaties/uitgaven/zevende-verzameling-bijdragen/bouwrekening-1450/'],
    [zeg('Goudse stadsregels', 'Gouda\'s town rules'), zeg('over laken, de markt en spelen op straat', 'on cloth, the market and games in the street'), 'https://n2t.net/ark:/60537/bCTzi1'],
    [zeg('Gouda Tijdmachine', 'Gouda Tijdmachine'), zeg('erven, akten en oude kaarten', 'plots, deeds and old maps'), 'https://www.goudatijdmachine.nl/omeka/s/data/item-set/96671'],
    [zeg('Duizend jaar Gouda', 'Duizend jaar Gouda'), zeg('het grote boek over de stad', 'the big book on the town\'s history'), 'https://www.goudatijdmachine.nl/wp-content/uploads/1000-jaar-gouda/Duizend-jaar-Gouda-Cultuur.pdf'],
  ] as [naam: string, wat: string, link: string][],
  dank: zeg('Met dank aan iedereen die deze stukken bewaarde, overschreef en openbaar maakte. Zie je een fout? Dan horen we dat graag.', 'With thanks to everyone who kept, transcribed and published these records. Spotted a mistake? We would love to hear it.'),
};
