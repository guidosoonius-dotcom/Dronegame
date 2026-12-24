// Wat er op de pagina anders staat dan bij Gouda: per regel de tekst uit index.html en wat ervoor in de plaats komt (vite.config.ts).
const GEEN_KPMG = 'Dit spel is een hobbyproject. Het is geen product van KPMG en er is geen band met KPMG.';
export const PAGINA: [oud: string, nieuw: string][] = [
  ['<main id="menu" class="laadt">', '<main id="menu" class="laadt" data-stad="amstelveen">'],
  ['/src/scherm/beeld/klei.avif', '/src/amstelveen/scherm/beeld/klei.avif'],
  ['Vlieg een drone door de binnenstad van Gouda. Jouw telefoon is de drone.', 'Vlieg een drone om het gebouw Langerhuize in Amstelveen. Jouw telefoon is de drone.'],
  ['Vlieg een drone door Gouda, in één take.', 'Vlieg een drone rond Langerhuize in Amstelveen, in één take.'],
  ['aria-label="Gouda laden"', 'aria-label="Amstelveen laden"'],
  ['<h2 id="weetkop">Gouda</h2>', '<h2 id="weetkop">Amstelveen</h2>'],
  ['Water, bruggen en bomen: BGT via PDOK.</p></div>', 'Wegen, water en bomen: BGT, NWB en AHN via PDOK. Geen product van KPMG.</p></div>'],
  ['Water, bruggen en bomen: BGT via PDOK. Straatnamen: NWB. Inspiratie: @into.thewildt.</p>', `Wegen, water en bomen: BGT via PDOK. Hoogtes: AHN. Straatnamen: NWB. Inspiratie: @into.thewildt.</p>\n    <p class="bron">${GEEN_KPMG}</p>`],
];
