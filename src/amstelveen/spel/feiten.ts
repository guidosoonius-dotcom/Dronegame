// Weetjes over de gebouwen rond Langerhuize en over het vliegen. Alleen tekst, zodat het laadscherm ze kan tonen terwijl de rest nog binnenkomt.
import { TIPS as gewoon } from '../../spel/feiten';

export const FEITEN = {
  'Noordoostvin': 'De vinnen op de hoeken zijn bekleed met natuursteen. Bij deze vleugel is het gebouw het hoogst.',
  'Zuidvin': 'Langerhuize, het hoofdkantoor van KPMG, is ontworpen door architect Marcel van der Schalk.',
  'Westvin': 'Zes kantoorvleugels met ronde bogen, samen zo\'n 60.000 vierkante meter. Opgeleverd in 2010.',
  'Noordwestvin': 'Onder het hele gebouw zitten ruim 3200 heipalen in de grond.',
  'Zwevende vergaderzalen': 'Ze hangen aan trekstangen boven elkaar en steken ongeveer acht meter uit de gevel.',
  'Glazen trap': 'Overal in het gebouw zijn doorkijkjes. Ook de trappenhuizen en liftkernen zijn doorzichtig.',
  'Daktuin oost': 'De tuin ligt op het dak van een garage van twee lagen, met plek voor bijna 1700 auto\'s.',
  'Daktuin west': 'Het gebouw is zo ontworpen dat je vanaf de snelweg tot in de binnentuin kunt kijken.',
  'Liftkernen': 'Onder de kantoren ligt een betonvloer van 80 centimeter dik. Daar rust alles op.',
  'Atrium': 'Twee grote atria slingeren omhoog tot aan het dak, met een glazen kap erop.',
  'Ziekenhuis Amstelland': 'Tijdens de bouw, in 1967, kreeg de straat zijn naam: de Laan van de Helende Meesters.',
  'Viaduct': 'De A9 gaat hier over de Burgemeester Boersweg en wordt verbreed van drie naar vier rijstroken per richting.',
} as const;
export type Pandnaam = keyof typeof FEITEN;
export const TIPS = gewoon;
