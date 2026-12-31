// Instellingen en het overzicht van de testronde.
import type { Comfort } from '../beeld/beeld';
import type { Stijl } from '../beeld/sfeer';
import type { Besturing } from '../invoer/duimen';
import { Kantel } from '../invoer/kantel';
import type { Bord } from '../online/bord';
import { bewaar, type Bewaard } from '../opslag';
import { alsTekst, gehaald, nieuweRonde, stand, type Ronde } from '../spel/proef';
import { zeg } from '../taal';
import { tuning, type Gevoeligheid } from '../tuning';
import { $, lampjes, nl } from './hud';
import { vraagNaam } from './naam';

const maak = <K extends keyof HTMLElementTagNameMap>(soort: K, tekst = '', klasse = '') => { const e = document.createElement(soort); e.textContent = tekst; if (klasse) e.className = klasse; return e; };
const knop = (tekst: string, klasse: string, doe: () => void) => { const k = maak('button', tekst, klasse); k.onclick = doe; return k; };
const toestel = () => `${zeg('scherm', 'screen')} ${screen.width} ${zeg('bij', 'by')} ${screen.height}, ${zeg('scherpte', 'sharpness')} ${nl(devicePixelRatio, 1)}`;

/** Eén instelling: een rode lijn met op elk punt een keuze. */
interface Rij { id: string; naam: string; keus: [waarde: string, tekst: string][]; lees: () => string; zet: (v: string) => void }

export function koppelPanelen(b: Bewaard, anders: (id: string) => void, open: (aan: boolean) => void, vlieg: (soort: Besturing, r: Ronde) => void, scores: Bord) {
  const instel = $<HTMLDialogElement>('instel'), proef = $<HTMLDialogElement>('proef');

  const zaak = (id: string, naam: string, uit: string, aan: string, lees: () => boolean, zet: (v: boolean) => void): Rij => ({ id, naam, keus: [['uit', uit], ['aan', aan]], lees: () => (lees() ? 'aan' : 'uit'), zet: v => zet(v === 'aan') });
  const los = (id: 'meetpaneel' | 'slinger' | 'omgekeerd', naam: string, uit = zeg('Uit', 'Off'), aan = zeg('Aan', 'On')) => zaak(id, naam, uit, aan, () => b[id], v => { b[id] = v; });
  const rust = (id: keyof Comfort, naam: string, uit: string, aan: string) => zaak(id, naam, uit, aan, () => b.comfort[id], v => { b.comfort[id] = v; });
  const BLADEN: [string, Rij[]][] = [
    [zeg('Spel', 'Game'), [
      ...($('moment').hidden ? [] : [{ id: 'stijl', naam: zeg('Moment', 'Time'), keus: [['goud', zeg('Gouden uur', 'Golden hour')], ['pijpaarde', 'Winter']], lees: () => b.stijl, zet: v => { b.stijl = v as Stijl; } } satisfies Rij]), // 1450 kent maar één moment
      los('slinger', zeg('Lichtspoor', 'Trail of lights')),
      { id: 'beeld', naam: zeg('Beeld', 'Graphics'), keus: [['vlot', zeg('Vlot', 'Fast')], ['auto', zeg('Automatisch', 'Automatic')], ['mooi', zeg('Mooi', 'Beautiful')]], lees: () => b.beeld, zet: v => { b.beeld = v as Bewaard['beeld']; } },
      { id: 'geluid', naam: zeg('Geluid', 'Sound'), keus: [['uit', zeg('Uit', 'Off')], ['effecten', zeg('Zonder muziek', 'No music')], ['alles', zeg('Met muziek', 'With music')]], lees: () => (!b.geluid ? 'uit' : b.muziek ? 'alles' : 'effecten'), zet: v => { b.geluid = v !== 'uit'; b.muziek = v === 'alles'; } }]],
    [zeg('Vliegen', 'Flying'), [
      ...(Kantel.mogelijk ? [{ id: 'gevoel', naam: zeg('Kantelen', 'Tilt'), keus: [['rustig', zeg('Rustig', 'Calm')], ['normaal', zeg('Normaal', 'Normal')], ['scherp', zeg('Scherp', 'Sharp')]], lees: () => b.gevoeligheid, zet: v => { b.gevoeligheid = v as Gevoeligheid; } } satisfies Rij, los('omgekeerd', zeg('Op en neer', 'Up and down'), zeg('Normaal', 'Normal'), zeg('Omgekeerd', 'Inverted'))] : []),
      rust('horizonVast', 'Horizon', zeg('Kantelt mee', 'Tilts along'), zeg('Vast', 'Fixed')), rust('kleineHoek', zeg('Beeldhoek', 'Field of view'), zeg('Ruim', 'Wide'), zeg('Kleiner', 'Narrower')), { id: 'geenSchok', naam: zeg('Schokken', 'Shaking'), keus: [['aan', zeg('Uit', 'Off')], ['uit', zeg('Aan', 'On')]], lees: () => (b.comfort.geenSchok ? 'aan' : 'uit'), zet: v => { b.comfort.geenSchok = v === 'aan'; } }]],
    [zeg('Meer', 'More'), [rust('rustigeRand', zeg('Donkere rand in bochten', 'Dark edges in turns'), zeg('Uit', 'Off'), zeg('Aan', 'On')), los('meetpaneel', zeg('Meetpaneel', 'Performance panel'))]],
  ];
  function rij(r: Rij) {
    const e = maak('div', '', 'instelling'), n = maak('span', r.naam), l = maak('div', '', 'keuzelijn'); n.id = `n-${r.id}`; l.id = `i-${r.id}`; l.setAttribute('role', 'group'); l.setAttribute('aria-labelledby', n.id); l.style.setProperty('--n', String(r.keus.length));
    const knoppen = r.keus.map(([v, tekst]) => { const k = knop('', '', () => { r.zet(v); toonKeus(); bewaar(b); anders(r.id); }); k.dataset.v = v; k.append(maak('i'), tekst); return k; }), toonKeus = () => knoppen.forEach(k => k.setAttribute('aria-pressed', String(k.dataset.v === r.lees()))); toonKeus();
    l.append(...knoppen); e.append(n, l); return e;
  }
  const tabs = BLADEN.map(([naam], i) => { const k = knop(naam, 'tab', () => blad(i)); k.type = 'button'; return k; }); $('bladen').append(...tabs);
  function blad(i: number) { tabs.forEach((k, j) => k.setAttribute('aria-pressed', String(i === j))); $('rijen').replaceChildren(...BLADEN[i][1].map(rij)); $('over').hidden = i !== 2; wie(); }
  let zekerWis = false; const wis = $<HTMLButtonElement>('wisknop'); const wie = (t = '') => { zekerWis = false; wis.textContent = zeg('Verwijder mijn scores', 'Delete my scores'); wis.hidden = !scores.naam; $('noemknop').textContent = scores.naam ? zeg('Naam wijzigen', 'Change name') : zeg('Kies een naam', 'Choose a name'); $('wieben').textContent = t || (scores.naam ? zeg(`Op het scorebord heet je ${scores.naam}.`, `Your name on the scoreboard is ${scores.naam}.`) : zeg('Je staat nog niet op het scorebord.', 'You are not on the scoreboard yet.')); };
  $('noemknop').onclick = async () => { await vraagNaam(scores); wie(); }; wis.onclick = async () => { if (!zekerWis) { zekerWis = true; wis.textContent = zeg('Ja, alles weg', 'Yes, delete it all'); return; } wis.disabled = true; const goed = await scores.wis(); wis.disabled = false; wie(goed ? zeg('Je naam en je scores zijn van het scorebord gehaald.', 'Your name and scores have been removed from the scoreboard.') : zeg('Dat lukt nu niet. Probeer het nog eens als je verbinding hebt.', 'That didn\'t work. Try again when you are online.')); };
  $('instelknop').onclick = () => { blad(0); instel.showModal(); open(true); }; instel.onclose = () => open(false);

  function bord(soort: Besturing): HTMLElement {
    const r = b.rondes[soort], blok = maak('div', '', 'bord'), rij = maak('div', '', 'rij'); blok.append(maak('h3', soort === 'kantelen' ? zeg('Kantelen', 'Tilt') : zeg('Duimen', 'Thumbs')));
    const start = (ronde: Ronde) => { proef.close(); instel.close(); vlieg(soort, ronde); };
    if (!r?.testers.length) { blok.append(maak('p', zeg('Nog niet getest.', 'Not tested yet.')), rij); rij.append(knop(zeg('Start de testronde', 'Start the test round'), 'knop', () => start(nieuweRonde(soort)))); return blok; }
    const s = stand(r), tabel = maak('table');
    blok.append(maak('p', s.alles ? zeg(`De toets is ${s.oordeel}: ${s.geslaagd} van de ${tuning.proef.testers} haalden het.`, `The test is ${s.oordeel === 'gehaald' ? 'passed' : 'not passed'}: ${s.geslaagd} of ${tuning.proef.testers} made it.`) : zeg(`${s.geslaagd} gehaald. Tester ${s.tester} is aan de beurt.`, `${s.geslaagd} passed. Tester ${s.tester} is up next.`)));
    const kop = maak('tr'); for (const k of ['', ...[1, 2, 3].map(i => `${zeg('Poging', 'Attempt')} ${i}`)].slice(0, tuning.proef.pogingen + 1)) { const c = maak(k ? 'th' : 'td', k); if (k) (c as HTMLTableCellElement).scope = 'col'; kop.append(c); } tabel.append(kop);
    r.testers.forEach((t, i) => { const tr = maak('tr'), th = maak('th', `Tester ${i + 1}`); th.scope = 'row'; tr.append(th); for (let p = 0; p < tuning.proef.pogingen; p++) tr.append(maak('td', t[p] ? `${nl(Math.min(t[p].tijd, tuning.proef.doel), 1)} s\n${lampjes(t[p].lichtjes)}` : '', t[p] && gehaald(t[p]) ? 'ja' : '')); tabel.append(tr); });
    blok.append(tabel, rij);
    if (!s.alles) rij.append(knop(zeg(`Verder met tester ${s.tester}`, `Continue with tester ${s.tester}`), 'knop', () => start(r)));
    rij.append(knop(zeg('Kopieer resultaat', 'Copy result'), 'knop stil', () => void kopieer(alsTekst(r, toestel()))));
    let zeker = false; const wis = knop(zeg('Opnieuw beginnen', 'Start over'), 'knop stil', () => { if (!zeker) { zeker = true; wis.textContent = zeg('Wis deze testers', 'Erase these testers'); return; } delete b.rondes[soort]; bewaar(b); toon(); }); rij.append(wis);
    return blok;
  }
  async function kopieer(t: string) { try { await navigator.clipboard.writeText(t); $('kopie').textContent = zeg('Gekopieerd. Plak het in een bericht.', 'Copied. Paste it into a message.'); } catch { $('kopie').textContent = t; } }
  function toon() { $('kopie').textContent = ''; $('borden').replaceChildren(...(Kantel.mogelijk ? (['kantelen', 'duimen'] as const) : (['duimen'] as const)).map(bord)); }
  const P = tuning.proef; $('proefuitleg').textContent = zeg(`Vijf mensen vliegen elk hooguit drie keer. Geef geen uitleg. Gehaald is: ${P.doel} seconden zonder crash en minstens ${P.lichtjes} lichtjes.`, `Five people each fly three times at most. Don't explain anything. To pass: ${P.doel} seconds without a crash and at least ${P.lichtjes} lights.`);
  $('proefknop').onclick = () => { toon(); proef.showModal(); };
}
