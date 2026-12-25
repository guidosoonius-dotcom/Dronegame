// Wat er op de pagina anders staat dan bij Gouda: per regel de tekst uit index.html en wat ervoor in de plaats komt, en diezelfde teksten in het Engels (vite.config.ts).
import { PAREN as gewoon } from '../pagina';
export { engels, zetPagina } from '../pagina';

const GEEN_DUWO = 'Dit spel is een hobbyproject en geen product van DUWO.';
export const PAGINA: [oud: string, nieuw: string][] = [
  ['<main id="menu" class="laadt">', '<main id="menu" class="laadt" data-stad="delft">'],
  ['/src/scherm/beeld/klei.avif', '/src/delft/scherm/beeld/klei.avif'],
  ['Vlieg een drone door de binnenstad van Gouda. Jouw telefoon is de drone.', 'Vlieg een drone door Delft, van het oude laboratorium aan de Kanaalweg tot de Nieuwe Kerk. Jouw telefoon is de drone.'],
  ['Vlieg een drone door Gouda, in één take.', 'Vlieg een drone door Delft, in één take.'],
  ['aria-label="Gouda laden"', 'aria-label="Delft laden"'],
  ['<h2 id="weetkop">Gouda</h2>', '<h2 id="weetkop">Delft</h2>'],
  ['Water, bruggen en bomen: BGT via PDOK.</p></div>', 'Wegen, water en bomen: BGT, NWB en AHN via PDOK. Geen product van DUWO.</p></div>'],
  ['Water, bruggen en bomen: BGT via PDOK. Straatnamen: NWB. Inspiratie: @into.thewildt. Muziek gemaakt met Suno.</p>', `Wegen, water en bomen: BGT via PDOK. Hoogtes: AHN. Straatnamen: NWB. Inspiratie: @into.thewildt. Muziek gemaakt met Suno.</p>\n    <p class="bron">${GEEN_DUWO}</p>`],
];
export const PAREN: [nl: string, en: string][] = [
  ...gewoon,
  ['Vlieg een drone door Delft, van het oude laboratorium aan de Kanaalweg tot de Nieuwe Kerk. Jouw telefoon is de drone.', 'Fly a drone through Delft, from the old laboratory on Kanaalweg to the New Church. Your phone is the drone.'],
  ['Vlieg een drone door Delft, in één take.', 'Fly a drone through Delft, in a single take.'],
  ['Delft laden', 'Loading Delft'],
  ['Gebouwen: © 3DBAG by tudelft3d and 3DGI, bewerkt. Wegen, water en bomen: BGT, NWB en AHN via PDOK. Geen product van DUWO.', 'Buildings: © 3DBAG by tudelft3d and 3DGI, edited. Roads, water and trees: BGT, NWB and AHN via PDOK. Not a DUWO product.'],
  [', bewerkt. Wegen, water en bomen: BGT via PDOK. Hoogtes: AHN. Straatnamen: NWB. Inspiratie: @into.thewildt. Muziek gemaakt met Suno.', ', edited. Roads, water and trees: BGT via PDOK. Elevation: AHN. Street names: NWB. Inspiration: @into.thewildt. Music made with Suno.'],
  [GEEN_DUWO, 'This game is a hobby project and not a DUWO product.'],
];
