// De verstopte grapjes van Waddinxveen. Waar ze staan: src/waddinxveen/stad/verstopt.ts. Wat er over het dorp gezegd wordt klopt: op de Brugweg mag je dertig, de hefbrug wordt sinds 2012 op afstand bediend en gaat gemiddeld vijf minuten open,
// langs de Gouwe stonden in de negentiende eeuw tot vijftien papiermolens, er werden stroopwafels gebakken, en de Brugkerk uit 1837 heeft een orgel uit 1808. De zwembadpas komt uit Kees de jongen, het boek van Theo Thijssen.
import type { Vondst } from '../../spel/vondsten';
import { zeg } from '../../taal';
import { VERSTOPT as V } from '../stad/verstopt';
export type { Vondst };

/** Wat rijdt, vaart of glijdt: src/waddinxveen/beeld/levend.ts houdt bij waar het is. */
export const PLEK: Record<'trekker' | 'schip' | 'kat', [number, number, number]> = { trekker: [0, -99, 0], schip: [0, -99, 0], kat: [V.curling.x, 0.6, -V.curling.y] };
const op = (p: { x: number; y: number; h: number }, hoger: number): [number, number, number] => [p.x, p.h + hoger, -p.y];

/** Waar je moet zoeken, voor de tip bij het lijstje. */
export const ZOEK = zeg('Kijk op de daken, in de achtertuinen, op het water en heel hoog bij de brug.', 'Look on the roofs, in the back gardens, on the water and very high up at the bridge.');
export const VONDSTEN: Vondst[] = [
  { id: 'eendjes', kop: zeg('Eenden eerst', 'Ducks first'), tekst: zeg('Op de Brugweg gaat het vaak over wie er voorrang heeft. Moeder eend is er al uit.', 'On the Brugweg they often debate who has right of way. Mother duck has made up her mind.'), pos: op(V.eendjes, 0.6), straal: 26 },
  { id: 'stroop', kop: zeg('Loopt gesmeerd', 'Smooth as syrup'), tekst: zeg('Vroeger bakten ze hier in het dorp stroopwafels. Deze fiets rijdt heerlijk, maar parkeer hem niet in de zon.', 'They used to bake stroopwafels in this village. A lovely ride, as long as you never park it in the sun.'), pos: op(V.stroop, 0.8), straal: 26 },
  { id: 'trekker', kop: zeg('Kijk, zo kan het ook', 'A shining example'), tekst: zeg('Je mag hier dertig. De boer haalt het net, met wind mee.', 'The limit here is thirty. The farmer just about gets there, with a tailwind.'), pos: PLEK.trekker, straal: 30 },
  { id: 'vogel', kop: zeg('Vogelverschrikker 2.0', 'Scarecrow 2.0'), tekst: zeg('Hij kocht een drone om de kraaien weg te jagen. De kraaien zijn er erg blij mee.', 'He bought a drone to chase the crows away. The crows are delighted with it.'), pos: op(V.vogel, 1.8), straal: 30 },
  { id: 'oma', kop: zeg('Nog één keertje dan', 'Just one more go'), tekst: zeg('Oma past op. De kleinkinderen zijn al een uur binnen.', 'Grandma is babysitting. The grandchildren went inside an hour ago.'), pos: op(V.oma, 1.6), straal: 34 },
  { id: 'vliegtuig', kop: zeg('Blaadje sommen', 'Airborne homework'), tekst: zeg('Rekenen ging matig, vouwen uitstekend.', 'Maths: so-so. Folding: excellent.'), pos: op(V.vliegtuig, 1.4), straal: 45 },
  { id: 'orgel', kop: zeg('Er wordt gerepeteerd', 'Rehearsal in progress'), tekst: zeg('Het orgel is uit 1808, de kerk uit 1837. Dat is 29 jaar repeteren.', 'The organ dates from 1808, the church from 1837. That is 29 years of rehearsal.'), pos: op(V.orgel, 2.6), straal: 60, van: 135 },
  { id: 'schapen', kop: zeg('De bus naar de polder', 'The bus to the polder'), tekst: zeg('Ze staan hier al even. Tel ze gerust, maar val niet in slaap.', 'They have been waiting for a while. Count them if you like, but stay awake.'), pos: op(V.schapen, 0.8), straal: 30 },
  { id: 'vliegers', kop: zeg('Ze hangen er nog', 'Still up there'), tekst: zeg('Waddinxveen had vroeger een groot vliegerfeest. Niemand heeft deze twee verteld dat het voorbij is.', 'Waddinxveen used to hold a big kite festival. Nobody told these two that it ended.'), pos: op({ x: V.vlieger.x + 10, y: V.vlieger.y + 8.6, h: V.vlieger.h }, 18), straal: 80 },
  { id: 'jongen', kop: zeg('De zwembadpas', 'The swimming-pool walk'), tekst: zeg('Zo loopt Kees de jongen, uit het boek van Theo Thijssen: voorover, armen zwaaien, iedereen voorbij.', 'This is how Kees walks in the novel by Theo Thijssen: lean forward, swing your arms, overtake everyone.'), pos: op(V.jongen, 1.1), straal: 34 },
  { id: 'kikker', kop: zeg('De koning van De Kroon', 'The king of De Kroon'), tekst: zeg('Onder een kroon hoort een koning. Een kus hoeft niet, applaus vindt hij wel fijn.', 'Every crown needs a king. No kiss required, though he does enjoy applause.'), pos: op(V.kikker, 3), straal: 60 },
  { id: 'mol', kop: zeg('Een halve meter diep', 'Half a metre down'), tekst: zeg('Een tuin boven op de winkels. De mol begon te graven en kwam uit bij de kaas.', 'A garden on top of the shops. The mole started digging and came out at the cheese counter.'), pos: op(V.mol, 0.7), straal: 24 },
  { id: 'wagen', kop: zeg('Wie durft?', 'Any volunteers?'), tekst: zeg('Er zit nog een euro in.', 'There is still a euro in it.'), pos: op(V.wagen, 0.7), straal: 40, van: 225 },
  { id: 'kat', kop: zeg('Ze heeft de steen', 'Queen of the stone'), tekst: zeg('Er wordt hard geveegd, maar de kat bepaalt zelf waar ze stopt.', 'They sweep as hard as they can, but the cat decides where it stops.'), pos: PLEK.kat, straal: 30, van: 90, stijl: 'pijpaarde' },
  { id: 'brugwachter', kop: zeg('Voor de zekerheid', 'Just in case'), tekst: zeg('Sinds 2012 gaat de brug op afstand open en dicht. Hij blijft zitten, voor als het internet uitvalt.', 'The bridge has been remote-controlled since 2012. He stays put, in case the Wi-Fi drops.'), pos: op(V.brugwachter, 1.2), straal: 45 },
  { id: 'waslijn', kop: zeg('Droogt lekker door', 'Good drying weather'), tekst: zeg('De hoogste waslijn van Waddinxveen. Bij harde wind hangt de was in Boskoop.', 'The highest washing line in Waddinxveen. In a strong wind the laundry ends up in Boskoop.'), pos: op(V.waslijn, -1), straal: 70 },
  { id: 'kasteel', kop: zeg('Kasteel in aanbouw', 'Castle under construction'), tekst: zeg('Een brugopening duurt gemiddeld vijf minuten. Precies genoeg voor vier torens.', 'The bridge stays open for five minutes on average. Just enough time for four towers.'), pos: PLEK.schip, straal: 45 },
  { id: 'boot', kop: zeg('Eén velletje', 'One last sheet'), tekst: zeg('Langs de Gouwe stonden ooit vijftien papiermolens. Dit is wat er nog van ronddrijft.', 'Fifteen paper mills once lined the Gouwe. This is what is still afloat.'), pos: op(V.boot, 0.8), straal: 40 },
  { id: 'ooievaar', kop: zeg('Penthouse met wenteltrap', 'Penthouse, spiral stairs'), tekst: zeg('Prachtig uitzicht en geen huur. Alleen van de trap wordt hij duizelig.', 'A splendid view and no rent. It is only the stairs that make him dizzy.'), pos: op(V.ooievaar, 1.4), straal: 60 },
  { id: 'snack', kop: zeg('De derde', 'Number three'), tekst: zeg('Er waren er drie. Twee werden kunst, de derde werd een borrelhapje.', 'There were three of them. Two became art, the third became a snack.'), pos: op(V.snack, 0.7), straal: 30 },
  { id: 'waaier', kop: zeg('Op drie, twee, een', 'On three, two, one'), tekst: zeg('Een oude pompwaaier weegt iets meer dan een drone kan tillen. We hebben het geprobeerd.', 'An old pump impeller weighs slightly more than a drone can lift. We tried.'), pos: op(V.waaier, 0.3), straal: 34 },
];
/** Waddinxveen heeft geen maker die opduikt. */
export const MAKERS: Vondst[] = [];
export const MAKER = { zoek: '', klaar: '' };
