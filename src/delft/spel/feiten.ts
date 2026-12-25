// Weetjes over de gebouwen van Delft en over het vliegen. Alleen tekst, zodat het laadscherm ze kan tonen terwijl de rest nog binnenkomt.
import { TIPS as gewoon } from '../../spel/feiten';
import { zeg } from '../../taal';

export const FEITEN = {
  'Oud laboratorium': zeg('Hier onderzochten studenten vanaf 1904 stroom en licht. Ontworpen door rijksbouwmeester Jacobus van Lokhorst.', 'From 1904, students came here to study electricity and light. Designed by government architect Jacobus van Lokhorst.'),
  'Dynamohal': zeg('Hier stonden de machines die stroom maakten voor de proeven. De loopkraan hangt er nog.', 'This hall held the machines that made electricity for the experiments. The overhead crane is still there.'),
  'Sterrenwacht': zeg('Vanaf 1895 leerden landmeters hier hun vak, met een koepel op het dak om de sterren te meten.', 'From 1895, surveyors trained here, with a dome on the roof for measuring the stars.'),
  'Studentenhuis': zeg('332 kamers voor studenten uit de hele wereld, achter een gevel van roestend staal.', '332 rooms for students from all over the world, behind a façade of weathering steel.'),
  'Sebastiaansbrug': zeg('Hier kun je er met je drone onderdoor.', 'You can fly your drone underneath this one.'),
  'Oostpoort': zeg('Van de acht stadspoorten van Delft is dit de enige die er nog staat. Gebouwd rond 1400.', 'Of the eight city gates of Delft, this is the only one still standing. Built around 1400.'),
  'Witte ophaalbrug': zeg('Hij hoort bij de Oostpoort en gaat nog steeds open voor boten.', 'It belongs to the Eastern Gate and still opens for boats.'),
  'Nieuwe Kerk': zeg('In deze kerk ligt Willem van Oranje begraven, net als bijna alle leden van het Koninklijk Huis.', 'William of Orange is buried in this church, as are almost all members of the Dutch royal family.'),
  'Toren van de Nieuwe Kerk': zeg('Met 108,75 meter de op één na hoogste kerktoren van Nederland. Alleen de Dom is hoger.', 'At 108.75 metres, the second tallest church tower in the Netherlands. Only the Dom is taller.'),
  'Stadhuis': zeg('In 1618 brandde het af. Alleen de toren, Het Steen, bleef staan. Hendrick de Keyser bouwde de rest nieuw.', 'It burned down in 1618. Only the tower, Het Steen, survived. Hendrick de Keyser built the rest anew.'),
  'Maria van Jesse': zeg('Een katholieke kerk uit 1882, met twee slanke torens boven de Burgwal.', 'A Catholic church from 1882, with two slender towers above the Burgwal.'),
  'Hugo de Groot': zeg('De geleerde die in een boekenkist uit de gevangenis ontsnapte. Zijn beeld staat hier sinds 1886.', 'The scholar who escaped from prison in a book chest. His statue has stood here since 1886.'),
} as const;
export type Pandnaam = keyof typeof FEITEN;
export const TIPS = gewoon;
