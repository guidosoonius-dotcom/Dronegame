// Weetjes over de bekende panden en over het vliegen. Alleen tekst, zodat het laadscherm ze kan tonen terwijl de rest nog binnenkomt.
import { zeg } from '../taal';

/** Voor op het kaartje als je een pand filmt, en voor op het laadscherm. */
export const FEITEN = {
  'Stadhuis': zeg('Gebouwd tussen 1448 en 1450, los op de Markt vanwege brandgevaar.', 'Built between 1448 and 1450, free-standing on the Markt because of the fire risk.'),
  'Sint-Janskerk': zeg('Met 123 meter de langste kerk van Nederland, met 72 Goudse Glazen.', 'At 123 metres the longest church in the Netherlands, with 72 stained-glass windows: the Gouda Windows.'),
  'Toren van de Sint-Jan': zeg('In de lantaarn boven op de toren hangt het carillon.', 'The carillon hangs in the lantern on top of the tower.'),
  'De Waag': zeg('Hier werd vanaf 1668 de kaas gewogen. Boven zat de wapenkamer van de schutterij.', 'Cheese was weighed here from 1668. Upstairs was the armoury of the civic guard.'),
  'De Zalm': zeg('Al in 1551 stond hier een herberg. De gevel moest zes voet lager blijven dan de Waag.', 'There was an inn here as early as 1551. The front had to stay six feet lower than the Weigh House.'),
  'Agnietenkapel': zeg('Het enige wat over is van het Sint-Agnietenklooster, van rond 1450.', 'All that is left of the convent of St Agnes, from around 1450.'),
  'Arti Legi': zeg('Voor kunst en wet: in 1855 gebouwd als tekenschool en kantongerecht.', 'For art and law: built in 1855 as a drawing school and district court.'),
  'Gouwekerk': zeg('Gebouwd tussen 1902 en 1904. De toren is met 80 meter het hoogste punt van Gouda.', 'Built between 1902 and 1904. At 80 metres, the tower is the highest point in Gouda.'),
  'De Moriaan': zeg('Een gevel uit 1617. Jarenlang zat hier een tabakswinkel, met houten tabaksrollen aan de pui.', 'A façade from 1617. For years this was a tobacconist\'s, with wooden tobacco rolls on the shopfront.'),
  'Museum Gouda': zeg('Het oude Catharina Gasthuis. De voorgevel met de pilasters is van 1665.', 'The former St Catherine\'s Hospital. The front with its pilasters dates from 1665.'),
  'Lazaruspoortje': zeg('Uit 1609, van het leprozenhuis. Boven de poort ligt de arme Lazarus voor de deur van de rijke man.', 'From 1609, once part of the leper house. Above the gate, poor Lazarus lies at the rich man\'s door.'),
  'Weeshuis': zeg('Boven het poortje uit 1643 houden twee weeskinderen het wapen van de stad vast.', 'Above the little gate from 1643, two orphans hold the city\'s coat of arms.'),
  'Jeruzalemkapel': zeg('Twaalf hoeken, naar het voorbeeld van de kerk van het Heilig Graf in Jeruzalem.', 'Twelve sides, modelled on the Church of the Holy Sepulchre in Jerusalem.'),
  'Sint-Joostkapel': zeg('Rond 1425 gesticht door de zakkendragers. Het torentje herinnert aan de toren die in 1869 is gesloopt.', 'Founded around 1425 by the grain porters. The turret recalls the tower that was pulled down in 1869.'),
  'Oud-Katholieke kerk': zeg('Begonnen als schuilkerk in 1630, verborgen achter een rij huizen. De gevel is van 1863.', 'Started in 1630 as a clandestine church, hidden behind a row of houses. The front dates from 1863.'),
  'Visbanken': zeg('Sinds 1588 de vismarkt. Aan de ene kant stond de vis uit Gouda, aan de andere kant die van buiten.', 'The fish market since 1588. Fish from Gouda on one side, fish from out of town on the other.'),
  'De Doelen': zeg('Het onderkomen van de schutters van Sint-Joris. Later kazerne, gymnasium, hbs en kleuterschool.', 'Home of the civic guards of St George. Later barracks, grammar school, high school and nursery school.'),
  'Regenboogpad': zeg('Bij de Tiendewegbrug steek je de singel over in alle kleuren. In 2016 lag het pad er al.', 'By the Tiendeweg bridge you cross in every colour. The crossing was already here in 2016.'),
  'Chocoladefabriek': zeg('Hier maakten ze chocoladesigaretten en -munten. Sinds 2014 is het de bibliotheek.', 'They once made chocolate cigarettes and coins here. It has been the library since 2014.'),
  'Vrouwetoren': zeg('Van de Onze-Lieve-Vrouwekapel bleef alleen de toren over. De klok is van 1590.', 'The tower is all that is left of the Chapel of Our Lady. Its bell dates from 1590.'),
  'Hofje van Cincq': zeg('Van Cornelis Cincq, uit 1700. Achter de poort wonen mensen, dus wij blijven buiten.', 'Founded by Cornelis Cincq, 1700. People live behind the gate, so we stay outside.'),
  'Hofje van Letmaet': zeg('Uit 1625, van Christina Ghijsberts, weduwe van Floris Letmaet. Let op de krullen van de muurankers.', 'From 1625, founded by Christina Ghijsberts, widow of Floris Letmaet. Mind the curly wall anchors.'),
  'Latijnse School': zeg('Een klooster uit de vijftiende eeuw. In 1666 kreeg het de voorname poort van de Latijnse School.', 'A fifteenth-century monastery. In 1666 it was given the grand gate of the Latin School.'),
  'Swanenburghshofje': zeg('Het poortje is van 1692. Hier wonen mensen: vlieg zacht en blijf boven de dakgoot.', 'The little gate dates from 1692. People live here: fly softly and stay above the gutters.'),
  'Goudse Glazen': zeg('Koning Filips II en zijn vrouw Maria Tudor van Engeland schonken dit glas in 1557.', 'King Philip II and his wife, Mary Tudor of England, gave this window in 1557.'),
  'Koorhek': zeg('Van rood en wit marmer met koperen spijlen. Het jaartal 1782 staat er in Romeinse cijfers op.', 'Red and white marble with brass bars. Its date, 1782, is up there in Roman numerals.'),
  'Orgel': zeg('Het grote orgel klinkt hier sinds 1736. Koning David zit bovenop, met zijn harp.', 'The great organ has sounded here since 1736. King David sits on top with his harp.'),
} as const;
export type Pandnaam = keyof typeof FEITEN;

/** Wat je aan de stuurknuppel hebt. De getallen horen bij take.ts en tuning.ts; tests/laadscherm.test.ts houdt ze gelijk. */
export const TIPS: [kop: string, tekst: string][] = [
  [zeg('Rakel de gevels', 'Skim the walls'), zeg('Binnen 60 centimeter van een muur krijg je acht punten per meter, vanaf anderhalve meter nog maar één.', 'Within 60 centimetres of a wall you score eight points per metre; from a metre and a half, only one.')],
  [zeg('Stuur vloeiend', 'Steer smoothly'), zeg('Zonder rukken loopt je flow op, en dan tellen je punten tot vijf keer zo zwaar.', 'Without jerks your flow builds up, and your points count for up to five times as much.')],
  [zeg('Eén accu, één take', 'One battery, one take'), zeg('Na 75 seconden is je accu leeg, op een paar routes wat later. Bewaar iets moois voor het eind.', 'Your battery lasts 75 seconds, a little longer on some routes. Save something beautiful for the end.')],
  [zeg('Houd het netjes', 'Mind the people'), zeg('Blijf hoog boven de mensen. Vlieg je te laag over ze heen, dan mis je een keurmerk.', 'Stay well above everyone\'s heads. Fly over them too low and you miss a badge.')],
];
