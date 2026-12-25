// De Engelse naam van gebouwen en plekken in Delft. Straten en grachten houden hun eigen naam.
import { NAMEN as gewoon } from '../namen';

export const NAMEN: Record<string, string> = {
  ...gewoon,
  'Oud laboratorium': 'Old Laboratory', 'Directeurswoning': 'Director\'s House', 'Dynamohal': 'Dynamo Hall', 'Sterrenwacht': 'Observatory', 'Oude Werktuigbouwkunde': 'Old Mechanical Engineering', 'Mijnbouwkunde': 'Old Mining Faculty',
  'Oostpoort': 'Eastern Gate', 'Witte ophaalbrug': 'White Drawbridge', 'Sebastiaansbrug': 'Sebastiaansbrug', 'Nieuwe Kerk': 'New Church', 'Toren van de Nieuwe Kerk': 'New Church Tower', 'Stadhuis': 'Town Hall', 'Maria van Jesse': 'Maria van Jesse Church',
  'Waterpoort': 'Water Gate', 'Het Blauwe Hart': 'The Blue Heart', 'Technische Fysica': 'Old Physics Faculty', 'Hugo de Groot': 'Hugo Grotius', 'Steeg': 'Alley', 'Studentenhuis': 'Student House',
};
