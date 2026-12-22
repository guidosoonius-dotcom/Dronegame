// Instellingen en het overzicht van de testronde.
import type { Comfort } from '../beeld/beeld';
import type { Stijl } from '../beeld/sfeer';
import type { Besturing } from '../invoer/duimen';
import { Kantel } from '../invoer/kantel';
import { bewaar, type Bewaard } from '../opslag';
import { alsTekst, gehaald, nieuweRonde, stand, type Ronde } from '../spel/proef';
import { tuning, type Gevoeligheid } from '../tuning';
import { $, nl } from './hud';

const maak = <K extends keyof HTMLElementTagNameMap>(soort: K, tekst = '', klasse = '') => { const e = document.createElement(soort); e.textContent = tekst; if (klasse) e.className = klasse; return e; };
const knop = (tekst: string, klasse: string, doe: () => void) => { const k = maak('button', tekst, klasse); k.onclick = doe; return k; };
const toestel = () => `scherm ${screen.width} bij ${screen.height}, scherpte ${nl(devicePixelRatio, 1)}`;

export function koppelPanelen(b: Bewaard, anders: () => void, vlieg: (soort: Besturing, r: Ronde) => void) {
  const instel = $<HTMLDialogElement>('instel'), proef = $<HTMLDialogElement>('proef');

  const vink = (id: string, lees: () => boolean, zet: (v: boolean) => void) => { const i = $<HTMLInputElement>(id); i.checked = lees(); i.onchange = () => { zet(i.checked); bewaar(b); }; };
  for (const k of ['horizonVast', 'kleineHoek', 'geenSchok', 'rustigeRand'] as (keyof Comfort)[]) vink(`i-${k}`, () => b.comfort[k], v => { b.comfort[k] = v; });
  for (const k of ['omgekeerd', 'geluid', 'meetpaneel', 'politie', 'slinger'] as const) vink(`i-${k}`, () => b[k], v => { b[k] = v; });
  const keuze = (id: string, lees: () => string, zet: (v: string) => void) => {
    const knoppen = [...$(id).querySelectorAll('button')], toon = () => knoppen.forEach(k => k.setAttribute('aria-pressed', String(k.dataset.v === lees())));
    for (const k of knoppen) k.onclick = () => { zet(k.dataset.v!); toon(); bewaar(b); anders(); }; toon();
  };
  keuze('gevoel', () => b.gevoeligheid, v => { b.gevoeligheid = v as Gevoeligheid; }); keuze('stijl', () => b.stijl, v => { b.stijl = v as Stijl; }); keuze('beeldkeuze', () => b.beeld, v => { b.beeld = v as Bewaard['beeld']; });
  $('instelknop').onclick = () => instel.showModal();

  function bord(soort: Besturing): HTMLElement {
    const r = b.rondes[soort], blok = maak('div', '', 'bord'), rij = maak('div', '', 'rij'); blok.append(maak('h3', soort === 'kantelen' ? 'Kantelen' : 'Duimen'));
    const start = (ronde: Ronde) => { proef.close(); vlieg(soort, ronde); };
    if (!r?.testers.length) { blok.append(maak('p', 'Nog niet getest.'), rij); rij.append(knop('Start de testronde', 'knop', () => start(nieuweRonde(soort)))); return blok; }
    const s = stand(r), tabel = maak('table');
    blok.append(maak('p', s.alles ? `De toets is ${s.oordeel}: ${s.geslaagd} van de ${tuning.proef.testers} haalden het.` : `${s.geslaagd} gehaald. Tester ${s.tester} is aan de beurt.`));
    const kop = maak('tr'); for (const k of ['', 'Poging 1', 'Poging 2', 'Poging 3'].slice(0, tuning.proef.pogingen + 1)) { const c = maak(k ? 'th' : 'td', k); if (k) (c as HTMLTableCellElement).scope = 'col'; kop.append(c); } tabel.append(kop);
    r.testers.forEach((t, i) => { const tr = maak('tr'), th = maak('th', `Tester ${i + 1}`); th.scope = 'row'; tr.append(th); for (let p = 0; p < tuning.proef.pogingen; p++) tr.append(maak('td', t[p] ? `${nl(Math.min(t[p].tijd, tuning.proef.doel), 1)} s\n${t[p].lichtjes} ${t[p].lichtjes === 1 ? 'lichtje' : 'lichtjes'}` : '', t[p] && gehaald(t[p]) ? 'ja' : '')); tabel.append(tr); });
    blok.append(tabel, rij);
    if (!s.alles) rij.append(knop(`Verder met tester ${s.tester}`, 'knop', () => start(r)));
    rij.append(knop('Kopieer resultaat', 'tekst', () => void kopieer(alsTekst(r, toestel()))));
    let zeker = false; const wis = knop('Opnieuw beginnen', 'tekst', () => { if (!zeker) { zeker = true; wis.textContent = 'Wis deze testers'; return; } delete b.rondes[soort]; bewaar(b); toon(); }); rij.append(wis);
    return blok;
  }
  async function kopieer(t: string) { try { await navigator.clipboard.writeText(t); $('kopie').textContent = 'Gekopieerd. Plak het in een bericht.'; } catch { $('kopie').textContent = t; } }
  function toon() { $('kopie').textContent = ''; $('borden').replaceChildren(...(Kantel.mogelijk ? (['kantelen', 'duimen'] as const) : (['duimen'] as const)).map(bord)); }
  const P = tuning.proef; $('proefuitleg').textContent = `Vijf mensen vliegen elk hooguit drie keer. Geef geen uitleg. Gehaald is: ${P.doel} seconden zonder crash en minstens ${P.lichtjes} lichtjes.`;
  $('proefknop').onclick = () => { toon(); proef.showModal(); };
}
