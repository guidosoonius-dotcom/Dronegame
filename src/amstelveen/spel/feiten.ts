// Weetjes over de gebouwen rond Langerhuize en over het vliegen. Alleen tekst, zodat het laadscherm ze kan tonen terwijl de rest nog binnenkomt.
import { TIPS as gewoon } from '../../spel/feiten';
import { zeg } from '../../taal';

export const FEITEN = {
  'Noordoostvin': zeg('De vinnen op de hoeken zijn bekleed met natuursteen. Bij deze vleugel is het gebouw het hoogst.', 'The fins on the corners are clad in natural stone. This wing is the tallest part of the building.'),
  'Zuidvin': zeg('Langerhuize, het hoofdkantoor van KPMG, is ontworpen door architect Marcel van der Schalk.', 'Langerhuize, the KPMG head office, was designed by architect Marcel van der Schalk.'),
  'Westvin': zeg('Zes kantoorvleugels met ronde bogen, samen zo\'n 60.000 vierkante meter. Opgeleverd in 2010.', 'Six curved office wings, around 60,000 square metres in all. Completed in 2010.'),
  'Noordwestvin': zeg('Onder het hele gebouw zitten ruim 3200 heipalen in de grond.', 'The whole building stands on more than 3,200 piles.'),
  'Zwevende vergaderzalen': zeg('Ze hangen aan trekstangen boven elkaar en steken ongeveer acht meter uit de gevel.', 'They hang from tension rods, one above the other, and jut out about eight metres from the façade.'),
  'Glazen trap': zeg('Overal in het gebouw zijn doorkijkjes. Ook de trappenhuizen en liftkernen zijn doorzichtig.', 'There are see-through views all over the building. Even the stairwells and lift shafts are transparent.'),
  'Daktuin oost': zeg('De tuin ligt op het dak van een garage van twee lagen, met plek voor bijna 1700 auto\'s.', 'The garden sits on top of a two-storey car park with room for almost 1,700 cars.'),
  'Daktuin west': zeg('Het gebouw is zo ontworpen dat je vanaf de snelweg tot in de binnentuin kunt kijken.', 'The building was designed so that you can see right into the garden from the motorway.'),
  'Liftkernen': zeg('Onder de kantoren ligt een betonvloer van 80 centimeter dik. Daar rust alles op.', 'Under the offices lies a concrete slab 80 centimetres thick. Everything rests on it.'),
  'Atrium': zeg('Twee grote atria slingeren omhoog tot aan het dak, met een glazen kap erop.', 'Two large atriums wind their way up to the roof, each topped with glass.'),
  'Ziekenhuis Amstelland': zeg('Tijdens de bouw, in 1967, kreeg de straat zijn naam: de Laan van de Helende Meesters.', 'In 1967, as it was being built, its street was named Laan van de Helende Meesters: Healing Masters Avenue.'),
  'Viaduct': zeg('De A9 gaat hier over de Burgemeester Boersweg en wordt verbreed van drie naar vier rijstroken per richting.', 'The A9 crosses Burgemeester Boersweg here and is being widened from three to four lanes each way.'),
  'Parkeergarage': zeg('Boven je hoofd groeit de daktuin. In het echt passen hier bijna 1700 auto\'s, verdeeld over twee lagen.', 'The roof garden grows right above your head. The real car park holds almost 1,700 cars on two floors.'),
  'Mozaïekbar': zeg('Een ronde bar midden in de hal, met steentjes van diep blauw tot paars.', 'A round bar in the middle of the hall, clad in tiles from deep blue to purple.'),
  'Glazen lift': zeg('Een ronde lift van glas, precies tussen de twee trappen. Wie erin staat, ziet de hele hal.', 'A round glass lift, right between the two staircases. From inside you can see the whole hall.'),
} as const;
export type Pandnaam = keyof typeof FEITEN;
export const TIPS = gewoon;
