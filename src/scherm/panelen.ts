// Instellingen en het overzicht van de testronde.
import type { Comfort } from '../beeld/beeld';
import type { Stijl } from '../beeld/sfeer';
import type { Besturing } from '../invoer/duimen';
import { Kantel } from '../invoer/kantel';
import type { Bord } from '../online/bord';
import { bewaar, type Bewaard } from '../opslag';
import { alsTekst, gehaald, nieuweRonde, stand, type Ronde } from '../spel/proef';
import { tuning, type Gevoeligheid } from '../tuning';
import { $, nl } from './hud';
import { vraagNaam } from './naam';

const maak = <K extends keyof HTMLElementTagNameMap>(soort: K, tekst = '', klasse = '') => { const e = document.createElement(soort); e.textContent = tekst; if (klasse) e.className = klasse; return e; };
const knop = (tekst: string, klasse: string, doe: () => void) => { const k = maak('button', tekst, klasse); k.onclick = doe; return k; };
const toestel = () => `scherm ${screen.width} bij ${screen.height}, scherpte ${nl(devicePixelRatio, 1)}`;

/** Eén instelling: een rode lijn met op elk punt een keuze. */
interface Rij { id: string; naam: string; keus: [waarde: string, tekst: string][]; lees: () => string; zet: (v: string) => void }

export function koppelPanelen(b: Bewaard, anders: (id: string) => void, open: (aan: boolean) => void, vlieg: (soort: Besturing, r: Ronde) => void, scores: Bord) {
  const instel = $<HTMLDialogElement>('instel'), proef = $<HTMLDialogElement>('proef');

  const zaak = (id: string, naam: string, uit: string, aan: string, lees: () => boolean, zet: (v: boolean) => void): Rij => ({ id, naam, keus: [['uit', uit], ['aan', aan]], lees: () => (lees() ? 'aan' : 'uit'), zet: v => zet(v === 'aan') });
  const los = (id: 'geluid' | 'meetpaneel' | 'slinger' | 'omgekeerd', naam: string, uit = 'Uit', aan = 'Aan') => zaak(id, naam, uit, aan, () => b[id], v => { b[id] = v; });
  const rust = (id: keyof Comfort, naam: string, uit: string, aan: string) => zaak(id, naam, uit, aan, () => b.comfort[id], v => { b.comfort[id] = v; });
  const BLADEN: [string, Rij[]][] = [
    ['Spel', [
      { id: 'stijl', naam: 'Moment', keus: [['goud', 'Gouden uur'], ['pijpaarde', 'Winter']], lees: () => b.stijl, zet: v => { b.stijl = v as Stijl; } },
      los('slinger', 'Lichtspoor'),
      { id: 'beeld', naam: 'Beeld', keus: [['vlot', 'Vlot'], ['auto', 'Automatisch'], ['mooi', 'Mooi']], lees: () => b.beeld, zet: v => { b.beeld = v as Bewaard['beeld']; } },
      los('geluid', 'Geluid')]],
    ['Vliegen', [
      ...(Kantel.mogelijk ? [{ id: 'gevoel', naam: 'Kantelen', keus: [['rustig', 'Rustig'], ['normaal', 'Normaal'], ['scherp', 'Scherp']], lees: () => b.gevoeligheid, zet: v => { b.gevoeligheid = v as Gevoeligheid; } } satisfies Rij, los('omgekeerd', 'Op en neer', 'Normaal', 'Omgekeerd')] : []),
      rust('horizonVast', 'Horizon', 'Kantelt mee', 'Vast'), rust('kleineHoek', 'Beeldhoek', 'Ruim', 'Kleiner'), { id: 'geenSchok', naam: 'Schokken', keus: [['aan', 'Uit'], ['uit', 'Aan']], lees: () => (b.comfort.geenSchok ? 'aan' : 'uit'), zet: v => { b.comfort.geenSchok = v === 'aan'; } }]],
    ['Meer', [rust('rustigeRand', 'Donkere rand in bochten', 'Uit', 'Aan'), los('meetpaneel', 'Meetpaneel')]],
  ];
  function rij(r: Rij) {
    const e = maak('div', '', 'instelling'), n = maak('span', r.naam), l = maak('div', '', 'keuzelijn'); n.id = `n-${r.id}`; l.id = `i-${r.id}`; l.setAttribute('role', 'group'); l.setAttribute('aria-labelledby', n.id); l.style.setProperty('--n', String(r.keus.length));
    const knoppen = r.keus.map(([v, tekst]) => { const k = knop('', '', () => { r.zet(v); toonKeus(); bewaar(b); anders(r.id); }); k.dataset.v = v; k.append(maak('i'), tekst); return k; }), toonKeus = () => knoppen.forEach(k => k.setAttribute('aria-pressed', String(k.dataset.v === r.lees()))); toonKeus();
    l.append(...knoppen); e.append(n, l); return e;
  }
  const tabs = BLADEN.map(([naam], i) => { const k = knop(naam, 'tab', () => blad(i)); k.type = 'button'; return k; }); $('bladen').append(...tabs);
  function blad(i: number) { tabs.forEach((k, j) => k.setAttribute('aria-pressed', String(i === j))); $('rijen').replaceChildren(...BLADEN[i][1].map(rij)); $('over').hidden = i !== 2; wie(); }
  let zekerWis = false; const wis = $<HTMLButtonElement>('wisknop'); const wie = (t = '') => { zekerWis = false; wis.textContent = 'Verwijder mijn scores'; wis.hidden = !scores.naam; $('noemknop').textContent = scores.naam ? 'Naam wijzigen' : 'Kies een naam'; $('wieben').textContent = t || (scores.naam ? `Op het scorebord heet je ${scores.naam}.` : 'Je staat nog niet op het scorebord.'); };
  $('noemknop').onclick = async () => { await vraagNaam(scores); wie(); }; wis.onclick = async () => { if (!zekerWis) { zekerWis = true; wis.textContent = 'Ja, alles weg'; return; } wis.disabled = true; const goed = await scores.wis(); wis.disabled = false; wie(goed ? 'Je naam en je scores zijn van het scorebord gehaald.' : 'Dat lukt nu niet. Probeer het nog eens als je verbinding hebt.'); };
  $('instelknop').onclick = () => { blad(0); instel.showModal(); open(true); }; instel.onclose = () => open(false);

  function bord(soort: Besturing): HTMLElement {
    const r = b.rondes[soort], blok = maak('div', '', 'bord'), rij = maak('div', '', 'rij'); blok.append(maak('h3', soort === 'kantelen' ? 'Kantelen' : 'Duimen'));
    const start = (ronde: Ronde) => { proef.close(); instel.close(); vlieg(soort, ronde); };
    if (!r?.testers.length) { blok.append(maak('p', 'Nog niet getest.'), rij); rij.append(knop('Start de testronde', 'knop', () => start(nieuweRonde(soort)))); return blok; }
    const s = stand(r), tabel = maak('table');
    blok.append(maak('p', s.alles ? `De toets is ${s.oordeel}: ${s.geslaagd} van de ${tuning.proef.testers} haalden het.` : `${s.geslaagd} gehaald. Tester ${s.tester} is aan de beurt.`));
    const kop = maak('tr'); for (const k of ['', 'Poging 1', 'Poging 2', 'Poging 3'].slice(0, tuning.proef.pogingen + 1)) { const c = maak(k ? 'th' : 'td', k); if (k) (c as HTMLTableCellElement).scope = 'col'; kop.append(c); } tabel.append(kop);
    r.testers.forEach((t, i) => { const tr = maak('tr'), th = maak('th', `Tester ${i + 1}`); th.scope = 'row'; tr.append(th); for (let p = 0; p < tuning.proef.pogingen; p++) tr.append(maak('td', t[p] ? `${nl(Math.min(t[p].tijd, tuning.proef.doel), 1)} s\n${t[p].lichtjes} ${t[p].lichtjes === 1 ? 'lichtje' : 'lichtjes'}` : '', t[p] && gehaald(t[p]) ? 'ja' : '')); tabel.append(tr); });
    blok.append(tabel, rij);
    if (!s.alles) rij.append(knop(`Verder met tester ${s.tester}`, 'knop', () => start(r)));
    rij.append(knop('Kopieer resultaat', 'knop stil', () => void kopieer(alsTekst(r, toestel()))));
    let zeker = false; const wis = knop('Opnieuw beginnen', 'knop stil', () => { if (!zeker) { zeker = true; wis.textContent = 'Wis deze testers'; return; } delete b.rondes[soort]; bewaar(b); toon(); }); rij.append(wis);
    return blok;
  }
  async function kopieer(t: string) { try { await navigator.clipboard.writeText(t); $('kopie').textContent = 'Gekopieerd. Plak het in een bericht.'; } catch { $('kopie').textContent = t; } }
  function toon() { $('kopie').textContent = ''; $('borden').replaceChildren(...(Kantel.mogelijk ? (['kantelen', 'duimen'] as const) : (['duimen'] as const)).map(bord)); }
  const P = tuning.proef; $('proefuitleg').textContent = `Vijf mensen vliegen elk hooguit drie keer. Geef geen uitleg. Gehaald is: ${P.doel} seconden zonder crash en minstens ${P.lichtjes} lichtjes.`;
  $('proefknop').onclick = () => { toon(); proef.showModal(); };
}
