// Weetjes over de gebouwen van Waddinxveen en over het vliegen. Alleen tekst, zodat het laadscherm ze kan tonen terwijl de rest nog binnenkomt.
import { TIPS as gewoon } from '../../spel/feiten';
import { zeg } from '../../taal';

export const FEITEN = {
  'Hefbrug': zeg('Sinds 1936, en 45 meter hoog. Het brugdek weegt 150 ton en gaat recht omhoog tussen twee torens.', 'Since 1936, and 45 metres tall. The deck weighs 150 tonnes and rises straight up between two towers.'),
  'Gemeentehuis': zeg('Een kantoor uit 2004, verbouwd en sinds 2018 het gemeentehuis. De fontein ervoor kwam in 2022.', 'An office from 2004, converted into the town hall in 2018. The fountain in front was added in 2022.'),
  'Raadhuis': zeg('In 1911 maakte architect Stuurman van het huis van een wethouder een raadhuis.', 'In 1911 architect Stuurman turned the house of an alderman into a town hall.'),
  'Brugkerk': zeg('Kerk uit 1837, ontworpen door A. Blaauw. Het orgel is nog ouder: dat is van 1808.', 'Church from 1837, designed by A. Blaauw. The organ is even older: it dates from 1808.'),
  'Theo Thijssenschool': zeg('School uit 1926 van architect Stuurman, genoemd naar de schrijver van Kees de jongen.', 'School from 1926 by architect Stuurman, named after the author of Kees the Boy.'),
  'De Stuurman': zeg('Op het bord staat 1923. En hoe heette de architect? Pieter Dirk Stuurman.', 'The sign reads 1923. And the name of the architect? Pieter Dirk Stuurman.'),
  'Oranjelaan 1': zeg('In 1922 gebouwd als onderwijzerswoning bij de school ernaast. Nu een gemeentelijk monument.', 'Built in 1922 as the teacher\'s house of the school next door. Now a municipal monument.'),
  'Huis met de gele banden': zeg('Aan de Brugweg: rode baksteen met gele banden, en een voortuin om door een ringetje te halen.', 'On the Brugweg: red brick with yellow bands, and a front garden as neat as a pin.'),
  'De Eendracht': zeg('In 1907 gebouwd als graanmaalderij van boeren die samenwerkten. Vandaar de naam: eendracht.', 'Built in 1907 as a grain mill by farmers who joined forces. Hence the name: Unity.'),
  'Villa De Stoof': zeg('Villa uit 1934, zo vierkant als een stoof. Zo\'n kistje met kooltjes hield vroeger je voeten warm.', 'Villa from 1934, as square as a "stoof": a little box of hot coals that kept your feet warm.'),
  'De Kroon': zeg('De bibliotheek en het theater van Waddinxveen, onder een gevel als een kroon.', 'The library and theatre of Waddinxveen, under a façade like a crown.'),
  'Woonblok met de kantelen': zeg('Wonen als een kasteelheer: dit blok aan het Gouweplein heeft kantelen op het dak.', 'Living like a lord: this block on the Gouweplein has battlements on its roof.'),
  'Gouweplein': zeg('Open sinds 2014. Het plein ligt drieënhalve meter boven de weg, met de auto\'s eronder.', 'Opened in 2014. The square sits three and a half metres above the road, over the car park.'),
  'De Wokkels': zeg('Twee spiralen van beeldhouwer Herman Makkink, ruim twaalf meter hoog. Kijk er eens van boven in.', 'Two spirals by sculptor Herman Makkink, over twelve metres tall. Take a look inside from above.'),
  'Gemaal Van der Breggen': zeg('Dieselgemaal uit 1934. Al in 1876 werd besloten om in Waddinxveen een gemaal Van der Breggen te bouwen.', 'Diesel pumping station from 1934. The decision to build a Van der Breggen station in Waddinxveen dates from 1876.'),
  'Boerderij aan de Kanaaldijk': zeg('Boerderij uit 1850, vlak onder de dijk. Nu een gemeentelijk monument.', 'Farmhouse from 1850, right below the dyke. Now a municipal monument.'),
  'Remonstrantse kerk': zeg('De eerste steen kwam in 1835, een jaar later was de kerk al in gebruik. Een rijksmonument.', 'The first stone was laid in 1835, and a year later the church was in use. A national monument.'),
  'Zuidkade 33 en 34': zeg('Een tweeling aan het water, in 1913 ontworpen door H. Dogterom.', 'Twins on the waterfront, designed by H. Dogterom in 1913.'),
  'Oude pastorie': zeg('Pastorie in chaletstijl van tussen 1910 en 1920, met pieken op het dak en op de dakkapel.', 'Chalet-style vicarage from between 1910 and 1920, with finials on the roof and the dormer.'),
  'Landhuis Sonnevanck': zeg('Landhuis uit 1920, met een veranda om de zon te vangen. Daar komt de naam vandaan.', 'Country house from 1920, with a veranda to catch the sun. That is what the name means.'),
  'Herenhuis aan de Nesse': zeg('Diep wit herenhuis uit de tweede helft van de negentiende eeuw, vlak bij de Gouwe.', 'Deep white mansion from the second half of the nineteenth century, close to the Gouwe.'),
  'De poort der bevrijding': zeg('Monument van Hendrik Sutterland uit 1947, voor hen die vielen in de oorlog.', 'Monument by Hendrik Sutterland from 1947, for those who fell in the war.'),
};
export type Pandnaam = keyof typeof FEITEN;
export const TIPS = gewoon;
