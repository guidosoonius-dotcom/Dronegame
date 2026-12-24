// De vaste teksten van index.html in beide talen. De pagina is in het Nederlands geschreven; bij het bouwen zet vite.config.ts hem in de taal van de stad, en wie zelf een andere taal kiest krijgt hem hier omgezet.
export const PAREN: [nl: string, en: string][] = [
  ['Vlieg een drone door de binnenstad van Gouda. Jouw telefoon is de drone.', 'Fly a drone through the old town of Gouda. Your phone is the drone.'],
  ['Vlieg een drone door Gouda, in één take.', 'Fly a drone through Gouda, in a single take.'],
  ['Gouda laden', 'Loading Gouda'], ['Aan het laden', 'Loading'], ['Taal', 'Language'], ['Een ogenblik, de stad wordt gebouwd.', 'One moment, the city is being built.'],
  ['Gebouwen: © 3DBAG by tudelft3d and 3DGI, bewerkt. Water, bruggen en bomen: BGT via PDOK.', 'Buildings: © 3DBAG by tudelft3d and 3DGI, edited. Water, bridges and trees: BGT via PDOK.'],
  ['Stoppen', 'Stop'], ['Nulstand', 'Recentre'], ['Sturen', 'Steer'], ['Rem', 'Brake'],
  ['Pauze', 'Paused'], ['Verder vliegen', 'Fly on'], ['Naar het menu', 'To the menu'], ['Zet je scherm vast', 'Lock your screen'], ['Zonder slot vliegen', 'Fly without the lock'],
  ['Nog een take', 'Another take'], ['Versla jezelf', 'Beat yourself'], ['Kies je route', 'Choose your route'], ['Vlieg', 'Take off'],
  ['Samen racen', 'Race together'], ['Live tegen je vrienden over dezelfde route, met hooguit acht drones.', 'Live against your friends on the same route, with up to eight drones.'], ['Je naam', 'Your name'], ['Doe mee', 'Join'], ['Nieuwe race', 'New race'], ['Deel', 'Share'], ['Verlaten', 'Leave'],
  ['Scorebord', 'Scoreboard'], ['Soort', 'Type'], ['Vliegen', 'Fly'], ['Periode', 'Period'], ['Deze week', 'This week'], ['Altijd', 'All time'],
  ['in je eentje', 'on your own'], ['met vrienden', 'with friends'], ['Oefenen', 'Practise'], ['Instellingen', 'Settings'], ['Sturen met', 'Steer with'], ['kantelen', 'tilt'], ['duimen', 'thumbs'], ['Gouden uur', 'Golden hour'],
  ['Soort instelling', 'Settings group'], ['Klaar', 'Done'], ['Naam wijzigen', 'Change name'], ['Verwijder mijn scores', 'Delete my scores'], ['Testronde', 'Test round'],
  ['Op het scorebord staan alleen de naam die je kiest en je scores. Vlieg je een jaar niet, dan verdwijnen ze. Race je samen, dan maken jullie toestellen rechtstreeks verbinding en kunnen ze elkaars internetadres zien. Doe dat dus met mensen die je kent.',
    'The scoreboard only shows the name you choose and your scores. If you don\'t fly for a year, they disappear. When you race together, your devices connect directly and can see each other\'s internet address, so do that with people you know.'],
  ['Gebouwen:', 'Buildings:'], [', bewerkt. Water, bruggen en bomen: BGT via PDOK. Straatnamen: NWB. Inspiratie: @into.thewildt. Muziek gemaakt met Suno.', ', edited. Water, bridges and trees: BGT via PDOK. Street names: NWB. Inspiration: @into.thewildt. Music made with Suno.'],
  ['Je naam op het scorebord', 'Your name on the scoreboard'], ['Bewaar', 'Save'], ['Liever niet', 'No thanks'], ['Iedereen kan het scorebord lezen. Kies dus een bijnaam of alleen je voornaam.', 'Anyone can read the scoreboard, so pick a nickname or just your first name.'], ['Terug', 'Back'],
  ['Verstopt', 'Hidden gems'], ['Goed gekeken. Dit heb je al gevonden:', 'Sharp eyes. This is what you have found:'],
];

/** Zet een tekst om met behoud van de ruimte eromheen. */
const om = (s: string, M: Map<string, string>) => { const k = s.trim(), n = M.get(k); return n === undefined ? s : s.replace(k, () => n); };
/** De broncode van de pagina, van het Nederlands naar het Engels. */
export function engels(html: string, paren: [string, string][]): string {
  const M = new Map(paren); return html.replace('<html lang="nl">', '<html lang="en">').replace(/>([^<>]+)</g, (_, s: string) => `>${om(s, M)}<`).replace(/ (aria-label|content)="([^"]+)"/g, (_, a: string, s: string) => ` ${a}="${om(s, M)}"`);
}
/** De pagina in de browser, naar de gekozen taal. */
export function zetPagina(taal: 'nl' | 'en', paren: [string, string][]) {
  const D = document.documentElement; if (D.lang === taal) return; D.lang = taal; const M = new Map(paren.map(([nl, en]) => (taal === 'en' ? [nl, en] : [en, nl]))), loop = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (loop.nextNode()) { const n = loop.currentNode as Text, s = om(n.data, M); if (s !== n.data) n.data = s; } for (const e of document.querySelectorAll('[aria-label]')) e.setAttribute('aria-label', om(e.getAttribute('aria-label')!, M));
}
