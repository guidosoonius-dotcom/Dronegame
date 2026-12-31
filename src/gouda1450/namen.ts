// De Engelse naam van gebouwen en plekken in 1450. Straten en bruggen houden hun eigen naam.
import { NAMEN as gewoon } from '../namen';

export const NAMEN: Record<string, string> = {
  ...gewoon,
  'Gouda in 1450': 'Gouda in 1450', 'Stadhuis in aanbouw': 'Town Hall under construction', 'Oud raadhuis': 'Old Council House', 'Hal': 'Market Hall', 'Kasteel': 'Castle', 'Chartertoren': 'Charter Tower', 'Dijkspoort': 'Dyke Gate', 'Drijfboom': 'Harbour Boom', 'Noodgodskapel': 'Noodgods Chapel',
  'Toren van de Noodgodskapel': 'Tower of the Noodgods Chapel', 'Stadskraan': 'Town Crane', 'Catharina Gasthuis': 'St Catherine\'s Hospital', 'School': 'School',
};
