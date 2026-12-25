import type { Besturing } from '../invoer/duimen';
import { getal, zeg } from '../taal';
import { tuning } from '../tuning';

export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
export const nl = getal;
export const lampjes = (n: number) => `${n} ${n === 1 ? zeg('lichtje', 'light') : zeg('lichtjes', 'lights')}`;

/** Schrijft alleen naar het scherm als er iets verandert; dat scheelt werk in elk beeld. */
function tekst(el: HTMLElement, t: string) { if (el.textContent !== t) el.textContent = t; }
/** Een plaatje voor bij een naam. Wie dit alvast aanroept, haalt het vast op. */
export const portret = (bron: string) => { const i = new Image(); i.src = bron; i.alt = ''; return i; };

let meldKlok = 0, kaartKlok = 0, straatKlok = 0;
export const hud = {
  toon(besturing: Besturing | null, uitleg = false) {
    const aan = besturing !== null, kantelt = besturing === 'kantelen', grof = navigator.maxTouchPoints > 0;
    $('hud').hidden = !aan; $('nul').hidden = !kantelt;
    $('duimL').hidden = !aan || !grof || kantelt; $('duimL').classList.toggle('weg', !uitleg); // de hint om te sturen gaat weg, gas en rem blijven altijd staan
    $('gas').hidden = $('rem').hidden = !grof || !kantelt; $('hendel').hidden = !aan || !grof || kantelt;
  },
  stuurt() { $('duimL').classList.add('weg'); },
  /** Gas en rem: de knop licht op zolang je hem indrukt, de rand van het gas loopt vol met je snelheid. `tip` laat de knop kloppen die je nu nodig hebt. */
  pedalen(gas: number, rem: number, snel: number, tip: 'gas' | 'rem' | null, vast: boolean) {
    const G = $('gas'), R = $('rem'), H = $('hendel'), kmu = `${Math.round(snel * 3.6)} ${zeg('km/u', 'km/h')}`; if (G.hidden && H.hidden) return;
    G.classList.toggle('in', gas > 0.05); R.classList.toggle('in', rem > 0.05); G.classList.toggle('tip', tip === 'gas'); R.classList.toggle('tip', tip === 'rem');
    for (const h of [H, $('stipR')]) { h.classList.toggle('gas', gas > 0.05); h.classList.toggle('rem', rem > 0.05); h.classList.toggle('tipgas', tip === 'gas'); h.classList.toggle('tiprem', tip === 'rem'); } H.classList.toggle('weg', vast); // onder je duim staat dezelfde hendel
    tekst(G.lastElementChild as HTMLElement, kmu); tekst(H.children[1] as HTMLElement, kmu); const v = String(Math.round(Math.max(0, Math.min(1, snel / tuning.vlucht.top)) * 100)); if (G.dataset.v !== v) { G.dataset.v = v; (G.querySelector('.vol') as SVGElement).style.strokeDasharray = `${v} 100`; }
  },
  klok(groot: string, klein: string, deel: number) { this.wijzerplaat(false); tekst($('tijd'), groot); tekst($('licht'), klein); $('balk').style.transform = `scaleX(${Math.min(1, Math.max(0, deel)).toFixed(3)})`; },
  /** De accu: het vak loopt zichtbaar leeg. Het donkere cijfer ligt op het gevulde deel, het lichte op de rest. */
  accu(deel: number, klein: string) {
    this.wijzerplaat(true); const p = `${Math.ceil(deel * 100)}%`; tekst($('accudeel'), p); tekst($('accudonker'), p); tekst($('licht'), klein);
    $('accuvol').style.transform = `scaleX(${deel.toFixed(4)})`; $('accudonker').style.clipPath = `inset(0 ${((1 - deel) * 100).toFixed(2)}% 0 0)`; const a = $('accu').classList; a.toggle('laag', deel <= 0.3); a.toggle('leeg', deel <= 0.12);
  },
  /** Drie rondjes onder de accu, een per opdracht: het rondje loopt vol. */
  doelen(d: { deel: number; klaar: boolean }[]) { const p = $('doelen'); p.hidden = !d.length; d.forEach((x, i) => { const e = p.children[i] as HTMLElement, v = x.klaar ? '1' : x.deel.toFixed(2); if (e.dataset.v === v) return; e.dataset.v = v; e.style.setProperty('--d', v); e.classList.toggle('klaar', x.klaar); }); },
  /** Bordjes in de lucht bij de plekken van een open opdracht. x en y in delen van het scherm. */
  merk(i: number, m: { tekst: string; x: number; y: number; helder: number } | null) { const e = $('merken').children[i] as HTMLElement; if (!m) { if (!e.hidden) e.hidden = true; return; } e.hidden = false; if (e.textContent !== m.tekst) { e.textContent = m.tekst; e.style.setProperty('--b', `${e.offsetWidth}px`); } e.style.setProperty('--x', (m.x * 100).toFixed(2)); e.style.top = `${(m.y * 100).toFixed(2)}%`; e.style.opacity = m.helder.toFixed(2); },
  wijzerplaat(accu: boolean) { if (!accu) $('doelen').hidden = true; $('accu').hidden = !accu; $('tijd').hidden = $('balkvak').hidden = accu; },
  flow(f: number | null) { $('flow').hidden = f === null; if (f === null) return; tekst($('flowx'), `×${Math.floor(f)}`); $('flowbalk').style.transform = `scaleX(${(f >= 5 ? 1 : f % 1).toFixed(2)})`; $('flow').classList.toggle('vol', f >= 5); },
  /** Zoekerhoekjes om een landmark. x en y in delen van het scherm. */
  kader(x = 0, y = 0, maat = 0, deel = 0) { const k = $('kader'); k.hidden = !maat; if (!maat) return; k.style.left = `${x * 100}%`; k.style.top = `${y * 100}%`; k.style.setProperty('--m', `${maat * 100}%`); (k.lastElementChild as HTMLElement).style.transform = `scaleX(${deel.toFixed(2)})`; },
  /** `beeld`: een rond portretje ernaast. */
  kaartje(kop: string, t: string, sec = 4.2, beeld?: string) { tekst($('kaartkop'), kop); tekst($('kaarttekst'), t); const k = $('kaartje'); k.querySelector('img')?.remove(); if (beeld) k.prepend(portret(beeld)); k.hidden = true; void k.offsetWidth; k.hidden = false; clearTimeout(kaartKlok); kaartKlok = window.setTimeout(() => { k.hidden = true; }, sec * 1000); },
  nabij(dichtst: number, kant: number, bocht: number, rustigeRand: boolean) {
    const k = Math.max(0, Math.min(1, (3 - dichtst) / 2.6)).toFixed(2);
    $('nabijL').style.opacity = kant < -0.15 ? k : '0'; $('nabijR').style.opacity = kant > 0.15 ? k : '0';
    $('nabijL').style.background = $('nabijR').style.background = dichtst < 0.8 ? '#ffd34d' : '#fff';
    $('rand').style.opacity = rustigeRand ? (0.35 + 0.65 * Math.abs(bocht)).toFixed(2) : '0';
  },
  /** De volgende plek op de route, met de afstand op tien meter nauwkeurig. */
  doel(d: { naam: string; ver: number } | null) { $('doel').hidden = !d; if (d) { tekst($('doelnaam'), d.naam); tekst($('doelver'), `${nl(Math.max(1, Math.round(d.ver / 10)) * 10)} m`); } },
  /** De pijl aan de rand voor wie de route kwijt is. De hoek loopt linksom vanaf rechts. */
  wijzer(w: { hoek: number; ver: number } | null) {
    const e = $('wijzer'); e.hidden = !w; if (!w) return;
    e.style.left = `${50 + 31 * Math.cos(w.hoek)}%`; e.style.top = `${50 - 30 * Math.sin(w.hoek)}%`; (e.firstElementChild as HTMLElement).style.transform = `rotate(${((-w.hoek * 180) / Math.PI).toFixed(1)}deg)`; tekst($('wijzertekst'), w.ver > 15 ? `Route, ${nl(Math.round(w.ver / 5) * 5)} m` : 'Route');
  },
  /** De naam van de straat waar je in vliegt: komt rustig op, blijft even staan en vervaagt weer. */
  straat(naam: string | null) {
    const s = $('straat'), aan = s.classList.contains('aan'); if (!naam) { if (aan || straatKlok) { clearTimeout(straatKlok); straatKlok = 0; s.classList.remove('aan'); } return; }
    clearTimeout(straatKlok); s.classList.remove('aan'); straatKlok = window.setTimeout(() => { tekst(s, naam); s.classList.add('aan'); straatKlok = window.setTimeout(() => this.straat(null), 3400); }, aan ? 350 : 0);
  },
  /** De naam boven een andere drone in de race. */
  naam(i: number, m: { tekst: string; kleur: string; x: number; y: number; helder: number } | null) { const e = $('namen').children[i] as HTMLElement; if (!m) { if (!e.hidden) e.hidden = true; return; } e.hidden = false; tekst(e, m.tekst); e.style.setProperty('--k', m.kleur); e.style.left = `${(m.x * 100).toFixed(2)}%`; e.style.top = `${(m.y * 100).toFixed(2)}%`; e.style.opacity = m.helder.toFixed(2); },
  /** Drie, twee, een. Of op wie we nog wachten. */
  aftel(groot: string | null, klein = '') { const a = $('aftel'); a.hidden = groot === null; if (groot === null) return; const b = a.firstElementChild as HTMLElement; if (b.textContent !== groot) { b.textContent = groot; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; } tekst(a.lastElementChild as HTMLElement, klein); },
  leeg() { this.aftel(null); for (let i = 0; i < 7; i++) this.naam(i, null); this.straat(null); this.doel(null); this.wijzer(null); for (const id of ['nabijL', 'nabijR', 'rand']) $(id).style.opacity = '0'; this.meld(''); this.kader(); for (const i of [0, 1, 2, 3]) this.merk(i, null); $('cut').hidden = $('aanloop').hidden = $('kaartje').hidden = true; },
  meld(t: string, sec = 2.2) { const m = $('melding'); tekst(m, t); m.hidden = !t; clearTimeout(meldKlok); if (t) meldKlok = window.setTimeout(() => { m.hidden = true; }, sec * 1000); },
  aanloop(t: string | null, helling = 0, vol = 0) {
    $('aanloop').hidden = t === null; if (t === null) return;
    tekst($('aanlooptekst'), t); $('toestel').setAttribute('transform', `rotate(${helling.toFixed(1)})`); $('ring').style.strokeDasharray = `${(vol * 100).toFixed(0)} 100`;
  },
  cut(t: string | null) { $('cut').hidden = t === null; if (t !== null) tekst($('cuttekst'), t); },
};
