// Wat er op de pagina anders staat dan bij Gouda: per regel de tekst uit index.html en wat ervoor in de plaats komt, en diezelfde teksten in het Engels (vite.config.ts).
import { PAREN as gewoon } from '../pagina';
export { engels, zetPagina } from '../pagina';

const GEEN_KPMG = 'Dit spel is een hobbyproject. Het is geen product van KPMG en er is geen band met KPMG.';
export const PAGINA: [oud: string, nieuw: string][] = [
  ['<main id="menu" class="laadt">', '<main id="menu" class="laadt" data-stad="amstelveen">'],
  ['/src/scherm/beeld/klei.avif', '/src/amstelveen/scherm/beeld/klei.avif'],
  ['Vlieg een drone door de binnenstad van Gouda. Jouw telefoon is de drone.', 'Vlieg een drone om het gebouw Langerhuize in Amstelveen. Jouw telefoon is de drone.'],
  ['Vlieg een drone door Gouda, in één take.', 'Vlieg een drone rond Langerhuize in Amstelveen, in één take.'],
  ['aria-label="Gouda laden"', 'aria-label="Amstelveen laden"'],
  ['<h2 id="weetkop">Gouda</h2>', '<h2 id="weetkop">Amstelveen</h2>'],
  ['Water, bruggen en bomen: BGT via PDOK.</p></div>', 'Wegen, water en bomen: BGT, NWB en AHN via PDOK. Geen product van KPMG.</p></div>'],
  ['Water, bruggen en bomen: BGT via PDOK. Straatnamen: NWB. Inspiratie: @into.thewildt. Muziek gemaakt met Suno.</p>', `Wegen, water en bomen: BGT via PDOK. Hoogtes: AHN. Straatnamen: NWB. Inspiratie: @into.thewildt. Muziek gemaakt met Suno.</p>\n    <p class="bron">${GEEN_KPMG}</p>`],
];
export const PAREN: [nl: string, en: string][] = [
  ...gewoon,
  ['Vlieg een drone om het gebouw Langerhuize in Amstelveen. Jouw telefoon is de drone.', 'Fly a drone around the Langerhuize building in Amstelveen. Your phone is the drone.'],
  ['Vlieg een drone rond Langerhuize in Amstelveen, in één take.', 'Fly a drone around Langerhuize in Amstelveen, in a single take.'],
  ['Amstelveen laden', 'Loading Amstelveen'],
  ['Gebouwen: © 3DBAG by tudelft3d and 3DGI, bewerkt. Wegen, water en bomen: BGT, NWB en AHN via PDOK. Geen product van KPMG.', 'Buildings: © 3DBAG by tudelft3d and 3DGI, edited. Roads, water and trees: BGT, NWB and AHN via PDOK. Not a KPMG product.'],
  [', bewerkt. Wegen, water en bomen: BGT via PDOK. Hoogtes: AHN. Straatnamen: NWB. Inspiratie: @into.thewildt. Muziek gemaakt met Suno.', ', edited. Roads, water and trees: BGT via PDOK. Elevation: AHN. Street names: NWB. Inspiration: @into.thewildt. Music made with Suno.'],
  [GEEN_KPMG, 'This game is a hobby project. It is not a KPMG product and has no connection with KPMG.'],
];
