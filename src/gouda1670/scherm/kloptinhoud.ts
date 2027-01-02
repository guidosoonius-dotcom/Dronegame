// Wat er op het kaartje 'Klopt dit?' staat: per plek een beeld uit het spel naast een oude kaart, prent of schilderij, en per onderdeel hoe zeker het is. Dezelfde cijfers wijzen in beide beelden hetzelfde aan. Alles komt uit het Bronnenboek 1670.
import { zeg } from '../../taal';
import { TEKEN } from '../spel/feiten';
import gouweBron from './beeld/klopt/gouwe-bron.webp?url';
import gouweSpel from './beeld/klopt/gouwe-spel.webp?url';
import raamBron from './beeld/klopt/raam-bron.webp?url';
import raamSpel from './beeld/klopt/raam-spel.webp?url';
import routeBron from './beeld/klopt/route-bron.webp?url';
import routeSpel from './beeld/klopt/route-spel.webp?url';
import sluisBron from './beeld/klopt/sluis-bron.webp?url';
import sluisSpel from './beeld/klopt/sluis-spel.webp?url';
import volkBron from './beeld/klopt/volk-bron.webp?url';
import volkSpel from './beeld/klopt/volk-spel.webp?url';
import waagBron from './beeld/klopt/waag-bron.webp?url';
import waagSpel from './beeld/klopt/waag-spel.webp?url';

/** Een punt in een beeld, in procenten van links en van boven. */
export type Punt = [x: number, y: number];
export interface Deel { kop: string; teken: keyof typeof TEKEN; tekst: string; spel?: Punt; bron?: Punt }
/** `maat` is de maat van het beeld zelf; past het niet in zijn kader, dan zegt `y` welk stuk je ziet: 0 de bovenkant, 100 de onderkant. */
export interface Beeld { src: string; alt: string; maat: [breed: number, hoog: number]; y?: number }
export interface Plek { id: string; stop: string; kop: string; breed?: true; spel: Beeld; bron: Beeld & { naam: string; van: string; link: string }; delen: Deel[]; verschil: string }
const GEWOON: [number, number] = [1020, 680], KAART: [number, number] = [1200, 566], STROOK: [number, number] = [1400, 408];
const BLAEU = { naam: zeg('Kaart van Blaeu, 1649', 'Blaeu\'s map, 1649'), van: zeg('Joan Blaeu, CC0, via Gouda Tijdmachine', 'Joan Blaeu, CC0, courtesy of Gouda Tijdmachine'), link: 'https://n2t.net/ark:/60537/bumH54' };

export const PLEKKEN: Plek[] = [
  { id: 'route', stop: zeg('Route', 'Route'), kop: zeg('De stad klopt, de vlieglijn is van ons', 'The town is real, the flight line is ours'),
    spel: { src: routeSpel, maat: KAART, alt: zeg('Gouda in 1670 van boven, in het spel, met de vlucht als rode lijn', 'Gouda in 1670 from above, in the game, with the flight as a red line') },
    bron: { src: routeBron, maat: KAART, alt: zeg('Ingekleurde stadskaart uit 1649 met dezelfde rode lijn erover', 'Coloured town map of 1649 with the same red line on top'), ...BLAEU },
    delen: [
      { kop: zeg('Water en straten', 'Water and streets'), teken: 'zeker', tekst: zeg('Ze liggen op hun plek en op maat.', 'They are in the right place and to scale.'), spel: [45, 60], bron: [44.2, 65] },
      { kop: zeg('Boog in de muur', 'Arch in the wall'), teken: 'zeker', tekst: zeg('Schepen gingen niet door de poort, maar er vlak naast.', 'Ships did not use the gate, but went in right beside it.'), spel: [24.4, 29], bron: [22.3, 26] },
      { kop: zeg('Tuinen', 'Gardens'), teken: 'denk', tekst: zeg('Van Blaeu. Zijn kaart zit er gemiddeld negen meter naast.', 'From Blaeu. On average his map is nine metres off.'), spel: [47, 40], bron: [47.5, 40] },
      { kop: zeg('De vlieglijn', 'The flight line'), teken: 'eigen', tekst: zeg('Gekozen omdat hij spannend vliegt.', 'Chosen because it is exciting to fly.'), spel: [80, 23], bron: [80, 23] }],
    verschil: zeg('● staat in een stuk uit die tijd of is nagemeten. ◐ is afgeleid, vaak uit een oudere of jongere bron. ◇ weten we alleen van andere steden. ○ hebben we zelf gekozen.', '● is in a document of the time or has been measured. ◐ is deduced, often from an older or later source. ◇ we only know from other towns. ○ is our own choice.') },
  { id: 'gouwe', stop: zeg('Gouwe', 'Gouwe'), kop: zeg('De trekschuit buiten de stad', 'The horse-drawn barge outside town'),
    spel: { src: gouweSpel, maat: GEWOON, y: 62, alt: zeg('Een ruiter op een jaagpaard trekt een schuit over de Gouwe, in het spel', 'A rider on a horse tows a barge along the Gouwe, in the game') },
    bron: { src: gouweBron, maat: GEWOON, y: 75, alt: zeg('Oude prent van een ruiter te paard die een schuit vol mensen trekt, met een stad erachter', 'Old print of a rider on horseback towing a barge full of people, with a town behind'), naam: zeg('Prent, rond 1674', 'Print, around 1674'), van: zeg('Jan Peeters en Gaspar Bouttats, CC0, via Gouda Tijdmachine', 'Jan Peeters and Gaspar Bouttats, CC0, via Gouda Tijdmachine'), link: 'https://n2t.net/ark:/60537/b2IaOt' },
    delen: [
      { kop: zeg('Jaagpad', 'Towpath'), teken: 'zeker', tekst: zeg('Aangelegd rond 1656, aan de noordkant van de Gouwe.', 'Laid around 1656, on the north side of the Gouwe.'), spel: [27, 76], bron: [44, 57] },
      { kop: zeg('Trekschuit', 'Barge'), teken: 'zeker', tekst: zeg('Ging twee keer per dag naar Amsterdam, acht uur varen.', 'Went to Amsterdam twice a day, an eight-hour trip.'), spel: [73, 66], bron: [83, 73] },
      { kop: zeg('Paard en ruiter', 'Horse and rider'), teken: 'denk', tekst: zeg('Zo staan ze op deze prent, met een zweep.', 'This is how the print shows them, with a whip.'), spel: [19.5, 57], bron: [19, 64] },
      { kop: zeg('Bomen en plassen', 'Trees and puddles'), teken: 'eigen', tekst: zeg('Waar elke boom en elke plas ligt, kozen wij.', 'We chose where every tree and puddle goes.'), spel: [12, 29] }],
    verschil: zeg('Kijk niet naar de stad op de prent: die is grotendeels verzonnen. In het echt stond er een hoge muur van baksteen, recht in het water.', 'Ignore the town in the print: most of it is made up. The real one had a tall brick wall standing straight in the water.') },
  { id: 'raam', stop: zeg('Oven', 'Kiln'), kop: zeg('De pottenbakker aan het Raam', 'The potter on the Raam'),
    spel: { src: raamSpel, maat: GEWOON, y: 48, alt: zeg('Een brandende oven en een pottenbakker achter de draaischijf in het spel', 'A burning kiln and a potter at the wheel in the game') },
    bron: { src: raamBron, maat: GEWOON, y: 72, alt: zeg('Oude prent van een pottenbakker achter een groot wiel, met een oven erachter', 'Old print of a potter at a large wheel, with a kiln behind'), naam: zeg('Prent uit 1694', 'Print of 1694'), van: zeg('Jan en Caspar Luyken, rechtenvrij, via DBNL', 'Jan and Caspar Luyken, free of rights, via DBNL'), link: 'https://www.dbnl.org/tekst/luyk001mens01_01/luyk001mens01_01_0072.php' },
    delen: [
      { kop: zeg('Pottenbakkers', 'Potters'), teken: 'zeker', tekst: zeg('Dertien gevonden, acht zeker. De meeste zaten hier.', 'Thirteen found, eight for certain. Most were here.'), spel: [77, 45] },
      { kop: zeg('De oven', 'The kiln'), teken: 'elders', tekst: zeg('In Delft is er een opgegraven van zes bij vijf meter.', 'One of six by five metres was dug up in Delft.'), spel: [13, 44], bron: [60.6, 27] },
      { kop: zeg('De draaischijf', 'The wheel'), teken: 'elders', tekst: zeg('Je trapt het grote wiel rond, net als op de prent.', 'You kick the big wheel round, just as in the print.'), spel: [60.5, 79], bron: [47.8, 86] },
      { kop: zeg('Kap en schoorsteen', 'Hood and chimney'), teken: 'eigen', tekst: zeg('Hoe die er in Gouda uitzagen, weet niemand.', 'Nobody knows what these looked like in Gouda.'), spel: [28, 20] }],
    verschil: zeg('De prent komt uit Amsterdam en is 24 jaar jonger. Een pijpmaker had zelf geen oven en bracht de pijpen naar een pottenbakker.', 'The print is from Amsterdam and 24 years younger. Pipe makers had no kiln of their own: they took their pipes to a potter.') },
  { id: 'sluis', stop: zeg('Sluis', 'Lock'), kop: zeg('Vismarkt, sluis en kraan', 'Fish market, lock and crane'),
    spel: { src: sluisSpel, maat: GEWOON, y: 30, alt: zeg('De Gouwe, de Donkere Sluis en de Haven van boven in het spel', 'The Gouwe, the Donkere Sluis and the harbour from above in the game') },
    bron: { src: sluisBron, maat: GEWOON, y: 30, alt: zeg('Uitsnede van een oude stadskaart met dezelfde grachten en de woorden De Sluys', 'Detail of an old town map with the same canals and the words De Sluys'), ...BLAEU },
    delen: [
      { kop: zeg('Donkere Sluis', 'Donkere Sluis'), teken: 'zeker', tekst: zeg('Loopt onder de straat door. Van boven zie je er niets van.', 'Runs beneath the street. From above you cannot see it.'), spel: [65.5, 37], bron: [68, 38.5] },
      { kop: zeg('Stadskraan', 'Town crane'), teken: 'zeker', tekst: zeg('Tilde in juni 1668 de stenen voor de Waag uit het schip.', 'Lifted the stones for the Weigh House in June 1668.'), spel: [92.5, 49], bron: [88.3, 56] },
      { kop: zeg('Vismarkt', 'Fish market'), teken: 'denk', tekst: zeg('Twee lange hallen aan het water, zoals Blaeu ze tekent.', 'Two long halls by the water, as Blaeu draws them.'), spel: [8.5, 57], bron: [12.5, 64] },
      { kop: zeg('Deuren die dichtgaan', 'Closing doors'), teken: 'eigen', tekst: zeg('Eb en vloed zijn echt. Hoe snel het gaat, kozen wij.', 'The tide is real. We chose how fast it moves.'), spel: [72.5, 45] }],
    verschil: zeg('Blaeu kijkt schuin tegen de huizen aan. Wat er achter de daken lag, zie je bij hem vaak niet, dus die erven vulden we deels zelf in.', 'Blaeu looks at the houses from an angle. He often does not show what lay behind the roofs, so we partly filled in those yards ourselves.') },
  { id: 'waag', stop: zeg('Waag', 'Scales'), kop: zeg('De gloednieuwe Waag', 'The brand new Weigh House'),
    spel: { src: waagSpel, maat: GEWOON, y: 72, alt: zeg('De Waag met kaas en mensen ervoor in het spel, rechts een hoek van het stadhuis', 'The Weigh House with cheese and people in the game, a corner of the town hall on the right') },
    bron: { src: waagBron, maat: [1020, 951], y: 57, alt: zeg('Oude gravure van de Waag met zakken, bundels en tonnen ervoor', 'Old engraving of the Weigh House with sacks, bundles and barrels in front'), naam: zeg('Gravure, rond 1700', 'Engraving, around 1700'), van: zeg('Arent Lepelaar, publiek domein, via Wikimedia Commons', 'Arent Lepelaar, public domain, via Wikimedia Commons'), link: 'https://commons.wikimedia.org/wiki/File:De_Waag_in_Gouda_door_Arent_Lepelaar_1712.jpg' },
    delen: [
      { kop: zeg('Het gebouw', 'The building'), teken: 'zeker', tekst: zeg('Het staat er nog: 11,30 meter breed en 13,18 meter diep.', 'It still stands: 11.30 metres wide and 13.18 metres deep.'), spel: [17.5, 50], bron: [48, 46] },
      { kop: zeg('Het reliëf', 'The relief'), teken: 'zeker', tekst: zeg('Mannen die kaas wegen, in wit marmer. Gemaakt in 1669.', 'Men weighing cheese, in white marble. Made in 1669.'), spel: [28, 32], bron: [34.7, 32] },
      { kop: zeg('Schaal in de poort', 'Scales in the gate'), teken: 'denk', tekst: zeg('Op de gravure hangt er ook een, aan touwen.', 'The engraving shows one there too, hanging from ropes.'), spel: [32.5, 59], bron: [40.5, 56] },
      { kop: zeg('Kaas op de grond', 'Cheese on the ground'), teken: 'eigen', tekst: zeg('De gravure toont zakken, bundels en tonnen, geen kaas.', 'The engraving has sacks, bundles and barrels, no cheese.'), spel: [24.5, 85], bron: [19, 74] }],
    verschil: zeg('De gravure is zo\'n dertig jaar jonger. En de tekenaar smokkelde: tussen het stadhuis en de Waag ligt in het echt 55 meter plein.', 'The engraving is some thirty years younger. And the artist cheated: the town hall and the Weigh House are really 55 metres apart.') },
  { id: 'volk', stop: zeg('Volk', 'People'), kop: zeg('De mensen op de Markt', 'The people on the market square'), breed: true,
    spel: { src: volkSpel, maat: STROOK, alt: zeg('Een wit paard met een baal op een slee, kooplui en stratenmakers in het spel', 'A white horse with a bale on a sledge, merchants and pavers in the game') },
    bron: { src: volkBron, maat: STROOK, alt: zeg('Schilderij van een plein met mannen in mantels en een wit paard voor een slee met een baal', 'Painting of a square with men in cloaks and a white horse pulling a sledge with a bale'), naam: zeg('Schilderij uit 1672', 'Painting of 1672'), van: zeg('Gerrit Berckheyde, Rijksmuseum, publiek domein', 'Gerrit Berckheyde, Rijksmuseum, public domain'), link: 'https://commons.wikimedia.org/wiki/File:Het_stadhuis_op_de_Dam_in_Amsterdam_Rijksmuseum_SK-A-34.jpeg' },
    delen: [
      { kop: zeg('Nieuwe bestrating', 'New paving'), teken: 'zeker', tekst: zeg('Albert Gielen bracht er 32 schepen zand voor.', 'Albert Gielen brought 32 ships of sand for it.'), spel: [55, 33] },
      { kop: zeg('Paard met slee', 'Horse and sledge'), teken: 'elders', tekst: zeg('Zonder wielen. De voerman loopt ernaast.', 'No wheels. The driver walks beside it.'), spel: [44.5, 62], bron: [50.5, 52] },
      { kop: zeg('Zwarte mantels', 'Black cloaks'), teken: 'elders', tekst: zeg('Op het schilderij zijn twee van de drie mantels zwart.', 'Two out of three cloaks in the painting are black.'), spel: [14.5, 82], bron: [24, 46] },
      { kop: zeg('Wie wat draagt', 'Who wears what'), teken: 'eigen', tekst: zeg('En ook waar iedereen staat en loopt.', 'And where everyone stands and walks as well.'), spel: [87.5, 58] }],
    verschil: zeg('Dit is de Dam in Amsterdam, twee jaar later. Van de Goudse Markt op een marktdag vonden we geen schilderij uit deze tijd.', 'This is Dam Square in Amsterdam, two years later. We found no painting from this time of a market day in Gouda.') },
];

export const SLOT = {
  stop: zeg('Bronnen', 'Sources'), kop: zeg('Wat we zelf kozen', 'What we chose ourselves'), uitleg: zeg('Hier geeft geen enkele bron de doorslag.', 'No source settles these points.'),
  keuzes: [zeg('Hoe snel de vloed opkomt', 'How fast the tide comes in'), zeg('De kaas op de grond voor de Waag', 'The cheese on the ground by the Weigh House'), zeg('De schoorstenen van de ovens', 'The chimneys of the kilns'), zeg('De voorgevel van elk los huis', 'The front of each single house'), zeg('Hoe groot het rode schavot was', 'How big the red scaffold was'), zeg('De kleur van zeilen en wimpels', 'The colour of sails and pennants'), zeg('Het weer: helder, na een natte nacht', 'The weather: clear, after a wet night')],
  bronkop: zeg('Zelf nazoeken', 'Look it up yourself'),
  bronnen: [
    [zeg('De bouw van de Waag', 'Building the Weigh House'), zeg('wie eraan werkte en wat het kostte', 'who worked on it and what it cost'), 'https://www.diegoude.nl/wp-content/uploads/2025/12/Tidinge-1998-3.pdf'],
    [zeg('De huizenboeken van Matthijs', 'The house books of Matthijs'), zeg('wie waar woonde, met de hand geschreven', 'who lived where, written by hand'), 'https://www.goudatijdmachine.nl/omeka/s/data/item/20099'],
    [zeg('Goudse sluizen', 'The locks of Gouda'), zeg('hoe de Donkere Sluis werkte', 'how the Donkere Sluis worked'), 'https://www.goudsvirtueelsluizenmuseum.nl/?page_id=1413'],
    [zeg('Opgravingen aan het Raam', 'Excavations on the Raam'), zeg('het afval van een pottenbakker en een pijpmaker', 'the waste of a potter and a pipe maker'), 'https://www.erfgoedhuis-zh.nl/media/x0xfq4c2/archeologische-kroniek-2014.pdf'],
    [zeg('De Markt, drie keer getekend', 'The square, drawn three times'), zeg('in 1646, 1649 en rond 1653', 'in 1646, 1649 and around 1653'), 'https://www.diegoude.nl/wp-content/uploads/2026/01/Tidinge-1997-extra-Als-een-schip-op-een-zee.pdf'],
  ] as [naam: string, wat: string, link: string][],
  dank: zeg('Met dank aan iedereen die deze stukken bewaarde, overschreef en openbaar maakte. Zie je een fout? Dan horen we dat graag.', 'With thanks to everyone who kept, transcribed and published these records. Spotted a mistake? We would love to hear it.'),
};
