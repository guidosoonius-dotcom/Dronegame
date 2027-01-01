// Het kaartje 'Klopt dit?': per plek het spel naast de oude kaart of prent, met genummerde punten en hoe zeker elk onderdeel is. Veeg of tik langs de lijn; tik op een beeld en het komt groot, nog een tik en je ziet de andere van de twee op dezelfde plek.
import { zeg } from '../../taal';
import { TEKEN } from '../spel/feiten';
import { PLEKKEN, SLOT, type Plek } from './kloptinhoud';
import './klopt.css';

const maak = <K extends keyof HTMLElementTagNameMap>(soort: K, klasse = '', ...inhoud: (Node | string)[]) => { const e = document.createElement(soort); if (klasse) e.className = klasse; e.append(...inhoud); return e; };
const verwijs = (tekst: string, link: string) => { const a = maak('a', '', tekst); a.href = link; a.target = '_blank'; a.rel = 'noreferrer'; return a; };
const knop = (klasse: string, tekst: string, doe: () => void) => { const k = maak('button', klasse, tekst); k.type = 'button'; k.onclick = doe; return k; };
/** De vier tekens getekend in plaats van als letter: niet elk toestel heeft ze alle vier even groot. */
const metTekens = (tekst: string) => tekst.split(/([●◐◇○])/).filter(Boolean).map(s => { const i = '●◐◇○'.indexOf(s); return i < 0 ? s : maak('b', `merk ${['zeker', 'denk', 'elders', 'eigen'][i]}`, maak('span', '', s)); });
type Kant = 'spel' | 'bron';

function beeld(p: Plek, kant: Kant): HTMLElement {
  const img = maak('img'); img.src = p[kant].src; img.alt = p[kant].alt; img.decoding = 'async'; img.loading = 'lazy'; [img.width, img.height] = p[kant].maat;
  const vlak = maak('span', 'vlak', img); vlak.style.setProperty('--a', String(img.width / img.height)); vlak.style.setProperty('--y', `${p[kant].y ?? 50}%`); p.delen.forEach((d, i) => { const q = d[kant]; if (!q) return; const s = maak('i', '', String(i + 1)); s.style.left = `${q[0]}%`; s.style.top = `${q[1]}%`; s.setAttribute('aria-hidden', 'true'); vlak.append(s); });
  return vlak;
}

let vel: HTMLDialogElement | null = null, dicht = () => {}, ga = (_: number, _vlot?: boolean) => {};

function bouw(): HTMLDialogElement {
  const d = maak('dialog', 'vel'); d.id = 'klopt'; d.setAttribute('aria-labelledby', 'kloptkop');
  const kop = maak('h2', '', zeg('Klopt dit?', 'Is this right?')); kop.id = 'kloptkop'; kop.tabIndex = -1; kop.autofocus = true;
  const lijn = maak('div', 'keuzelijn'), baan = maak('div', 'baan'), groot = maak('div', 'groot'); groot.hidden = true;
  const stops = [...PLEKKEN.map(p => p.stop), SLOT.stop]; lijn.style.setProperty('--n', String(stops.length)); lijn.setAttribute('role', 'group'); lijn.setAttribute('aria-label', zeg('Kies een plek', 'Choose a place'));
  const knoppen = stops.map((naam, i) => { const k = knop('', '', () => ga(i)); k.append(maak('i'), naam); return k; }); lijn.append(...knoppen);

  const toonGroot = (p: Plek, kant: Kant) => {
    const wissel = (k: Kant) => { groot.dataset.kant = k; pillen.forEach((b, i) => b.setAttribute('aria-pressed', String((i ? 'bron' : 'spel') === k))); }, terug = () => { groot.hidden = true; groot.replaceChildren(); knoppen[PLEKKEN.indexOf(p)].focus({ preventScroll: true }); };
    const pillen = [knop('', zeg('Spel', 'Game'), () => wissel('spel')), knop('', p.bron.naam, () => wissel('bron'))], a = beeld(p, 'spel'), b = beeld(p, 'bron'); a.classList.add('spel'); b.classList.add('bron');
    const lijst = maak('div', 'stapel', a, b); lijst.onclick = () => wissel(groot.dataset.kant === 'spel' ? 'bron' : 'spel');
    groot.replaceChildren(lijst, maak('div', 'voet', maak('div', 'pilrij', ...pillen), knop('knop', zeg('Terug', 'Back'), terug))); wissel(kant); groot.hidden = false; pillen[kant === 'bron' ? 1 : 0].focus({ preventScroll: true });
  };
  for (const p of PLEKKEN) {
    const paar = maak('div', `paar${p.breed ? ' breed' : ''}`);
    for (const kant of ['spel', 'bron'] as const) { const k = maak('button', 'kader', beeld(p, kant), maak('b', '', kant === 'spel' ? zeg('Spel', 'Game') : p.bron.naam)); k.type = 'button'; k.onclick = () => toonGroot(p, kant); paar.append(k); }
    const delen = maak('ol', 'delen', ...p.delen.map((x, i) => { return maak('li', '', maak('i', '', String(i + 1)), maak('div', '', maak('h4', '', x.kop, ' ', maak('span', 'teken', ...metTekens(TEKEN[x.teken]))), maak('p', '', x.tekst))); }));
    baan.append(maak('section', '', maak('h3', '', p.kop), paar, delen, maak('p', 'verschil', ...metTekens(p.verschil)), maak('p', 'bron', `${p.bron.naam}: `, p.bron.link ? verwijs(p.bron.van, p.bron.link) : p.bron.van)));
  }
  baan.append(maak('section', 'slot', maak('div', '', maak('h3', '', SLOT.kop), maak('p', '', SLOT.uitleg), maak('ul', '', ...SLOT.keuzes.map(k => maak('li', '', ...metTekens('○'), maak('span', '', k))))), maak('div', '', maak('h3', '', SLOT.bronkop), maak('ul', 'bronnen', ...SLOT.bronnen.map(([naam, wat, link]) => maak('li', '', verwijs(naam, link), maak('small', '', wat)))), maak('p', 'bron', SLOT.dank))));

  let nu = -1; const zet = (i: number) => { if (i === nu) return; nu = i; knoppen.forEach((k, j) => k.setAttribute('aria-pressed', String(j === i))); [...baan.children].forEach((s, j) => { (s as HTMLElement).inert = j !== i; }); };
  ga = (i, vlot = true) => { zet(i); (baan.children[i] as HTMLElement).scrollTop = 0; baan.scrollTo({ left: i * baan.clientWidth, behavior: vlot && !matchMedia('(prefers-reduced-motion:reduce)').matches ? 'smooth' : 'instant' }); };
  baan.addEventListener('scroll', () => { const x = baan.scrollLeft / Math.max(1, baan.clientWidth), i = Math.round(x); if (Math.abs(x - i) < 0.06) zet(i); }, { passive: true });
  const sluit = () => { if (!d.open) return; d.close(); };
  d.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (groot.hidden) sluit(); else (groot.querySelector('.voet>.knop') as HTMLButtonElement).click(); } else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && groot.hidden) { e.preventDefault(); ga(Math.min(stops.length - 1, Math.max(0, nu + (e.key === 'ArrowRight' ? 1 : -1)))); } });
  new ResizeObserver(() => { if (d.open && nu >= 0) baan.scrollLeft = nu * baan.clientWidth; }).observe(baan); // het scherm draait: blijf bij dezelfde plek
  d.addEventListener('close', () => { groot.hidden = true; groot.replaceChildren(); dicht(); });
  d.append(maak('div', 'kop', kop, lijn, knop('knop', zeg('Klaar', 'Done'), sluit)), baan, groot); return d;
}

/** Opent het kaartje. `bij`: leg het binnen dit vak, dat zelf gedraaid kan liggen; anders vult het het scherm. */
export function toonKlopt(bij: HTMLElement | null, klaar: () => void): void {
  vel ??= bouw(); if (vel.open) return; dicht = klaar; (bij ?? document.body).append(vel); if (bij) vel.show(); else vel.showModal(); ga(0, false);
}
