// Wat er op de pagina van 1670 anders staat dan bij het Gouda van nu: per regel de tekst uit index.html en wat ervoor in de plaats komt, en diezelfde teksten in het Engels (vite.config.ts).
import { PAREN as gewoon } from '../pagina';
export { engels, zetPagina } from '../pagina';

const OVER = '<p class="bron">Op het scorebord staan alleen de naam die je kiest en je scores. Vlieg je een jaar niet, dan verdwijnen ze. Race je samen, dan maken jullie toestellen rechtstreeks verbinding en kunnen ze elkaars internetadres zien. Doe dat dus met mensen die je kent.</p>';
const BRON = '<p class="bron">Gebouwen: <a href="https://docs.3dbag.nl/en/copyright" target="_blank" rel="noreferrer">© 3DBAG by tudelft3d and 3DGI</a>, bewerkt. Water, bruggen en bomen: BGT via PDOK. Straatnamen: NWB. Inspiratie: @into.thewildt. Muziek gemaakt met Suno.</p>';
const PROEF = 'Dit is een proef. Je punten en je album van 1670 blijven op dit toestel staan.';
const BRONNEN = 'Gouda in 1670 is nagebouwd uit de bouwrekening van de Waag, metingen van straten en huizen uit 1617, huizenboeken en de stadskaart van Blaeu. Percelen en akten: Gouda Tijdmachine. Water: BGT via PDOK. Wat we niet weten, hebben we zelf ingevuld; op elk kaartje staat hoe zeker iets is. Muziek gemaakt met Suno.';
export const PAGINA: [oud: string, nieuw: string][] = [
  ['<main id="menu" class="laadt">', '<main id="menu" class="laadt" data-stad="toen">'],
  ['/src/scherm/beeld/klei.avif', '/src/gouda1670/scherm/beeld/klei.avif'],
  ['Vlieg een drone door de binnenstad van Gouda. Jouw telefoon is de drone.', 'Vlieg een drone door Gouda in 1670, op een marktdag in mei. Jouw telefoon is de drone.'],
  ['Vlieg een drone door Gouda, in één take.', 'Vlieg een drone door Gouda in 1670, in één take.'],
  ['aria-label="Gouda laden"', 'aria-label="Gouda in 1670 laden"'],
  ['<h2 id="weetkop">Gouda</h2>', '<h2 id="weetkop">Gouda in 1670</h2>'],
  ['href="/1450/"><span>Tijdreis <small>naar 1450</small>', 'href="/"><span>Tijdreis <small>terug naar nu</small>'],
  ['<button class="halte" id="raceknop">', '<button class="halte" id="kloptknop"><span>Klopt dit? <small>spel naast bron</small></span><i class="punt"></i></button>\n      <button class="halte" id="raceknop" hidden>'], ['<button id="wissel" hidden></button>', '<button id="wissel" hidden></button><button id="kloptuitslag">Klopt dit?</button>'], ['id="bordknop"', 'id="bordknop" hidden'], ['id="moment"', 'id="moment" hidden'], ['id="noemknop"', 'id="noemknop" hidden'], ['id="proefknop"', 'id="proefknop" hidden'], ['<p id="wieben">', '<p id="wieben" hidden>'],
  ['<p class="bron">Gebouwen: © 3DBAG by tudelft3d and 3DGI, bewerkt. Water, bruggen en bomen: BGT via PDOK.</p>', '<p class="bron">Water en percelen: Gouda Tijdmachine en BGT via PDOK, teruggebracht naar 1670.</p>'],
  [OVER, `<p class="bron">${PROEF}</p>`], [BRON, `<p class="bron">${BRONNEN}</p>`],
];
export const PAREN: [nl: string, en: string][] = [
  ...gewoon,
  ['Vlieg een drone door Gouda in 1670, op een marktdag in mei. Jouw telefoon is de drone.', 'Fly a drone through Gouda in 1670, on a market day in May. Your phone is the drone.'],
  ['Vlieg een drone door Gouda in 1670, in één take.', 'Fly a drone through Gouda in 1670, in a single take.'],
  ['Gouda in 1670 laden', 'Loading Gouda in 1670'],
  ['terug naar nu', 'back to today'], ['Klopt dit?', 'Is this right?'], ['spel naast bron', 'game next to source'],
  ['Water en percelen: Gouda Tijdmachine en BGT via PDOK, teruggebracht naar 1670.', 'Water and plots: Gouda Tijdmachine and BGT via PDOK, taken back to 1670.'],
  [PROEF, 'This is a trial. Your points and your album of 1670 stay on this device.'],
  [BRONNEN, 'Gouda in 1670 is rebuilt from the building accounts of the weigh house, measurements of streets and houses from 1617, house registers and the town map by Blaeu. Plots and deeds: Gouda Tijdmachine. Water: BGT via PDOK. What we do not know, we filled in ourselves; every card shows how certain something is. Music made with Suno.'],
];
