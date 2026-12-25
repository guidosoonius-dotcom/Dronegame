// De Engelse naam van gebouwen en plekken rond Langerhuize. Straten houden hun eigen naam.
import { NAMEN as gewoon } from '../namen';

export const NAMEN: Record<string, string> = {
  ...gewoon,
  'Noordoostvin': 'Northeast Fin', 'Zuidvin': 'South Fin', 'Westvin': 'West Fin', 'Noordwestvin': 'Northwest Fin', 'Zwevende vergaderzalen': 'Floating Meeting Rooms', 'Glazen trap': 'Glass Staircase',
  'Daktuin oost': 'East Roof Garden', 'Daktuin west': 'West Roof Garden', 'Liftkernen': 'Lift Towers', 'Ziekenhuis Amstelland': 'Amstelland Hospital', 'Viaduct': 'Viaduct', 'Parkeergarage': 'Car Park', 'Mozaïekbar': 'Mosaic Bar', 'Glazen lift': 'Glass Lift', 'Dakluik': 'Roof hatch',
  'Verkeer op de A9': 'A9 motorway traffic', 'Het water achter Langerhuize': 'The canal behind Langerhuize', 'Doorgang': 'Gap',
};
