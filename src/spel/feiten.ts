// Weetjes over de bekende panden en over het vliegen. Alleen tekst, zodat het laadscherm ze kan tonen terwijl de rest nog binnenkomt.

/** Voor op het kaartje als je een pand filmt, en voor op het laadscherm. */
export const FEITEN = {
  'Stadhuis': 'Gebouwd tussen 1448 en 1450, los op de Markt vanwege brandgevaar.',
  'Sint-Janskerk': 'Met 123 meter de langste kerk van Nederland, met 72 Goudse Glazen.',
  'Toren van de Sint-Jan': 'In de lantaarn boven op de toren hangt het carillon.',
  'De Waag': 'Hier werd vanaf 1668 de kaas gewogen. Boven zat de wapenkamer van de schutterij.',
  'De Zalm': 'Al in 1551 stond hier een herberg. De gevel moest zes voet lager blijven dan de Waag.',
  'Agnietenkapel': 'Het enige wat over is van het Sint-Agnietenklooster, van rond 1450.',
  'Arti Legi': 'Voor kunst en wet: in 1855 gebouwd als tekenschool en kantongerecht.',
  'Gouwekerk': 'Gebouwd tussen 1902 en 1904. De toren is met 80 meter het hoogste punt van Gouda.',
  'De Moriaan': 'Een gevel uit 1617. Jarenlang zat hier een tabakswinkel, met houten tabaksrollen aan de pui.',
  'Museum Gouda': 'Het oude Catharina Gasthuis. De voorgevel met de pilasters is van 1665.',
  'Lazaruspoortje': 'Uit 1609, van het leprozenhuis. Boven de poort ligt de arme Lazarus voor de deur van de rijke man.',
  'Weeshuis': 'Boven het poortje uit 1643 houden twee weeskinderen het wapen van de stad vast.',
  'Jeruzalemkapel': 'Twaalf hoeken, naar het voorbeeld van de kerk van het Heilig Graf in Jeruzalem.',
  'Sint-Joostkapel': 'Rond 1425 gesticht door de zakkendragers. Het torentje herinnert aan de toren die in 1869 is gesloopt.',
  'Oud-Katholieke kerk': 'Begonnen als schuilkerk in 1630, verborgen achter een rij huizen. De gevel is van 1863.',
  'Visbanken': 'Sinds 1588 de vismarkt. Aan de ene kant stond de vis uit Gouda, aan de andere kant die van buiten.',
} as const;
export type Pandnaam = keyof typeof FEITEN;

/** Wat je aan de stuurknuppel hebt. De getallen horen bij take.ts en tuning.ts; tests/laadscherm.test.ts houdt ze gelijk. */
export const TIPS: [kop: string, tekst: string][] = [
  ['Rakel de gevels', 'Binnen 60 centimeter van een muur krijg je acht punten per meter, vanaf anderhalve meter nog maar één.'],
  ['Stuur vloeiend', 'Zonder rukken loopt je flow op, en dan tellen je punten tot vijf keer zo zwaar.'],
  ['Eén accu, één take', 'Na 75 seconden is je accu leeg. Bewaar iets moois voor het eind.'],
  ['Houd het netjes', 'Blijf hoog boven de mensen. Vlieg je te laag over ze heen, dan mis je een keurmerk.'],
];
