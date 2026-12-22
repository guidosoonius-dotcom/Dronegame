import type { Besturing } from '../invoer/duimen';
import { tuning } from '../tuning';

export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
export const nl = (n: number, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
export const lampjes = (n: number) => `${n} ${n === 1 ? 'lichtje' : 'lichtjes'}`;

/** Schrijft alleen naar het scherm als er iets verandert; dat scheelt werk in elk beeld. */
function tekst(el: HTMLElement, t: string) { if (el.textContent !== t) el.textContent = t; }

let meldKlok = 0;
export const hud = {
  toon(besturing: Besturing | null, uitleg = false) {
    const aan = besturing !== null, kantelt = besturing === 'kantelen', grof = navigator.maxTouchPoints > 0;
    $('hud').hidden = !aan; $('nul').hidden = !kantelt;
    $('duimL').hidden = $('duimR').hidden = !aan || !grof;
    $('duimL').classList.toggle('weg', !uitleg); $('duimR').classList.toggle('weg', !uitleg);
    tekst($('duimL'), kantelt ? 'Rem' : 'Sturen'); tekst($('duimR'), kantelt ? 'Gas' : 'Gas en rem');
  },
  duimGebruikt(links: boolean, rechts: boolean) { if (links) $('duimL').classList.add('weg'); if (rechts) $('duimR').classList.add('weg'); },
  stand(tijd: number, gepakt: number, dichtst: number, kant: number, bocht: number, rustigeRand: boolean) {
    tekst($('tijd'), nl(Math.floor(tijd * 10) / 10, 1)); tekst($('licht'), lampjes(gepakt));
    $('balk').style.transform = `scaleX(${Math.min(1, tijd / tuning.proef.doel).toFixed(3)})`;
    const k = Math.max(0, Math.min(1, (3 - dichtst) / 2.6)).toFixed(2);
    $('nabijL').style.opacity = kant < -0.15 ? k : '0'; $('nabijR').style.opacity = kant > 0.15 ? k : '0';
    $('nabijL').style.background = $('nabijR').style.background = dichtst < 0.8 ? '#ffd34d' : '#fff';
    $('rand').style.opacity = rustigeRand ? (0.35 + 0.65 * Math.abs(bocht)).toFixed(2) : '0';
  },
  leeg() { for (const id of ['nabijL', 'nabijR', 'rand']) $(id).style.opacity = '0'; this.meld(''); $('cut').hidden = $('aanloop').hidden = true; },
  meld(t: string, sec = 2.2) { const m = $('melding'); tekst(m, t); m.hidden = !t; clearTimeout(meldKlok); if (t) meldKlok = window.setTimeout(() => { m.hidden = true; }, sec * 1000); },
  aanloop(t: string | null, helling = 0, vol = 0) {
    $('aanloop').hidden = t === null; if (t === null) return;
    tekst($('aanlooptekst'), t); $('toestel').setAttribute('transform', `rotate(${helling.toFixed(1)})`); $('ring').style.strokeDasharray = `${(vol * 100).toFixed(0)} 100`;
  },
  cut(t: string | null) { $('cut').hidden = t === null; if (t !== null) tekst($('cuttekst'), t); },
};
