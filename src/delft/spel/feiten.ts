// Weetjes over de gebouwen van Delft en over het vliegen. Alleen tekst, zodat het laadscherm ze kan tonen terwijl de rest nog binnenkomt.
import { TIPS as gewoon } from '../../spel/feiten';
import { zeg } from '../../taal';

export const FEITEN = {
  'Oud laboratorium': zeg('Hier onderzochten studenten vanaf 1904 stroom en licht. Ontworpen door rijksbouwmeester Jacobus van Lokhorst.', 'From 1904, students came here to study electricity and light. Designed by government architect Jacobus van Lokhorst.'),
  'Dynamohal': zeg('Stoommachines dreven hier vanaf 1903 de dynamo\'s aan die stroom maakten voor de proeven.', 'From 1903, steam engines here drove the dynamos that made electricity for the experiments.'),
  'Sterrenwacht': zeg('Vanaf 1895 leerden landmeters hier hun vak, met een koepel op het dak om de sterren te meten.', 'From 1895, surveyors trained here, with a dome on the roof for measuring the stars.'),
  'Studentenhuis': zeg('332 kamers voor studenten uit de hele wereld, achter een gevel van roestend staal.', '332 rooms for students from all over the world, behind a façade of weathering steel.'),
  'Sebastiaansbrug': zeg('Deze brug is van 2020. De oude was te zwak voor de tram. Je kunt er met je drone onderdoor.', 'This bridge opened in 2020; the old one was too weak for trams. You can fly your drone underneath.'),
  'Oostpoort': zeg('Van de acht stadspoorten van Delft is dit de enige die er nog staat. Gebouwd rond 1400.', 'Of the eight city gates of Delft, this is the only one still standing. Built around 1400.'),
  'Waterpoort': zeg('De Oostpoort heeft twee doorgangen: één voor wagens, en deze voor boten. Een stuk stadsmuur verbindt ze.', 'The Eastern Gate has two ways in: one for carts, and this one for boats. A stretch of city wall joins them.'),
  'Witte ophaalbrug': zeg('Deze ijzeren ophaalbrug is uit 1903 en heet eigenlijk de Kleine Oostpoortbrug.', 'This iron drawbridge dates from 1903. Its official name is the Kleine Oostpoortbrug.'),
  'Nieuwe Kerk': zeg('In deze kerk ligt Willem van Oranje begraven, net als bijna alle leden van het Koninklijk Huis.', 'William of Orange is buried in this church, as are almost all members of the Dutch royal family.'),
  'Toren van de Nieuwe Kerk': zeg('Met 108,75 meter de op één na hoogste kerktoren van Nederland. Alleen de Dom is hoger.', 'At 108.75 metres, the second tallest church tower in the Netherlands. Only the Dom is taller.'),
  'Stadhuis': zeg('In 1618 brandde het af. Alleen de toren, Het Steen, bleef staan. Hendrick de Keyser bouwde de rest nieuw.', 'It burned down in 1618. Only the tower, Het Steen, survived. Hendrick de Keyser built the rest anew.'),
  'Maria van Jesse': zeg('De twee torens uit 1882 zijn expres verschillend: ze lijken op die van de Oude en de Nieuwe Kerk.', 'Its two towers from 1882 differ on purpose: they echo those of the Old Church and the New Church.'),
  'Het Blauwe Hart': zeg('Kunstwerk van Marcel Smink uit 1998, van blauw glas. Het staat voor de techniek en het Delfts blauw.', 'A 1998 artwork in blue glass by Marcel Smink. It stands for technology and for Delft Blue.'),
  'Hugo de Groot': zeg('De geleerde die in een boekenkist uit de gevangenis ontsnapte. Zijn beeld staat hier sinds 1886.', 'The scholar who escaped from prison in a book chest. His statue has stood here since 1886.'),
} as const;
export type Pandnaam = keyof typeof FEITEN;
/** In Delft verschilt de accu per route (`accu` in src/delft/route.ts). */
export const TIPS: typeof gewoon = gewoon.map(t => t[1].includes('75') ? [t[0], zeg('Een lange route krijgt een grotere accu, maar leeg raakt hij toch. Bewaar iets moois voor het eind.', 'Longer routes get a bigger battery, but it still runs out. Save something beautiful for the end.')] : t);
