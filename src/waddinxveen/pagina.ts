// Wat er op de pagina anders staat dan bij Gouda: per regel de tekst uit index.html en wat ervoor in de plaats komt, en diezelfde teksten in het Engels (vite.config.ts).
import { PAREN as gewoon } from '../pagina';
export { engels, zetPagina } from '../pagina';

export const PAGINA: [oud: string, nieuw: string][] = [
  ['<main id="menu" class="laadt">', '<main id="menu" class="laadt" data-stad="waddinxveen">'],
  ['/src/scherm/beeld/klei.avif', '/src/waddinxveen/scherm/beeld/klei.avif'],
  ['Vlieg een drone door de binnenstad van Gouda. Jouw telefoon is de drone.', 'Vlieg een drone door Waddinxveen: onder de hefbrug door, over de Brugweg en langs de Wokkels. Jouw telefoon is de drone.'],
  ['Vlieg een drone door Gouda, in één take.', 'Vlieg een drone door Waddinxveen, in één take.'],
  ['aria-label="Gouda laden"', 'aria-label="Waddinxveen laden"'],
  ['<h2 id="weetkop">Gouda</h2>', '<h2 id="weetkop">Waddinxveen</h2>'],
  ['Water, bruggen en bomen: BGT via PDOK.</p></div>', 'Wegen, water en bomen: BGT, NWB en AHN via PDOK. Gevels en tuinen naar luchtfoto’s van Beeldmateriaal Nederland (CC BY).</p></div>'],
  ['Water, bruggen en bomen: BGT via PDOK. Straatnamen: NWB.', 'Wegen, water en bomen: BGT via PDOK. Hoogtes: AHN. Straatnamen: NWB. Gevels en tuinen naar luchtfoto’s van Beeldmateriaal Nederland (CC BY).'],
];
export const PAREN: [nl: string, en: string][] = [
  ...gewoon,
  ['Vlieg een drone door Waddinxveen: onder de hefbrug door, over de Brugweg en langs de Wokkels. Jouw telefoon is de drone.', 'Fly a drone through Waddinxveen: under the lift bridge, along the Brugweg and past the twisted towers. Your phone is the drone.'],
  ['Vlieg een drone door Waddinxveen, in één take.', 'Fly a drone through Waddinxveen, in a single take.'],
  ['Waddinxveen laden', 'Loading Waddinxveen'],
  ['Gebouwen: © 3DBAG by tudelft3d and 3DGI, bewerkt. Wegen, water en bomen: BGT, NWB en AHN via PDOK. Gevels en tuinen naar luchtfoto’s van Beeldmateriaal Nederland (CC BY).', 'Buildings: © 3DBAG by tudelft3d and 3DGI, edited. Roads, water and trees: BGT, NWB and AHN via PDOK. House fronts and gardens after aerial photos by Beeldmateriaal Nederland (CC BY).'],
  [', bewerkt. Wegen, water en bomen: BGT via PDOK. Hoogtes: AHN. Straatnamen: NWB. Gevels en tuinen naar luchtfoto’s van Beeldmateriaal Nederland (CC BY). Inspiratie: @into.thewildt. Muziek gemaakt met Suno.', ', edited. Roads, water and trees: BGT via PDOK. Elevation: AHN. Street names: NWB. House fronts and gardens after aerial photos by Beeldmateriaal Nederland (CC BY). Inspiration: @into.thewildt. Music made with Suno.'],
];
