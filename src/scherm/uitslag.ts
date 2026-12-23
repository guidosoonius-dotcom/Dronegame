// De uitslag van een take of race, naast de herhaling die doorloopt.
import type { Race } from '../spel/race';
import type { Samenrace } from '../spel/samen';
import type { Uitslag } from '../spel/take';
import { tuning } from '../tuning';
import { SOORTNAAM, type Opdracht } from '../spel/opdrachten';
import { css } from '../spel/kleuren';
import { racetijd } from './bord';
import { $, nl } from './hud';

const el = (soort: string, klasse: string, tekst = '') => { const e = document.createElement(soort); if (klasse) e.className = klasse; e.textContent = tekst; return e; };
const regel = (naam: string, waarde: string, aan = true) => { const r = el('div', aan ? 'regel' : 'regel uit'); r.append(el('span', '', naam), el('b', '', waarde)); return r; };
const tijd = (s: number) => `${nl(Math.max(0, s), 2)} s`;

let teller = 0;
function telOp(doel: number) { // de punten lopen op, tenzij iemand rust wil
  cancelAnimationFrame(teller); const b = $('punten'), van = performance.now(), duur = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1100;
  const tik = () => { const k = duur ? Math.min(1, (performance.now() - van) / duur) : 1; b.textContent = nl(Math.round(doel * (1 - (1 - k) ** 3))); if (k < 1) teller = requestAnimationFrame(tik); }; tik();
}

const KOP = { accu: 'De accu is leeg', zelf: 'Dat staat erop', crash: 'CUT!' } as const;
const ALLES = 4; // Eén take, Loop, Drie hoogtes en Nette piloot

export function toonTake(u: Uitslag, naam: string, record: boolean, kanRacen: boolean, opdrachten: Opdracht[]) {
  $('uitslagkop').textContent = KOP[u.reden]; $('uitslagtake').textContent = `${naam}, ${nl(u.meters)} m in ${nl(u.duur, 0)} s`; telOp(u.punten); $('puntlabel').textContent = record ? 'Je beste take' : '';
  $('regels').replaceChildren(
    regel('Rakel', nl(u.rakel)), regel('Kader', nl(u.kader), u.kader > 0), regel('Doorgang', nl(u.doorgang), u.doorgang > 0), regel('Eindshot', nl(u.slot), u.slot > 0),
    regel('Opdrachten', nl(u.bonus), u.bonus > 0), regel('Keurmerken', `${u.keurmerken.length} van ${ALLES}`, u.keurmerken.length > 0));
  $('keur').replaceChildren(...opdrachten.map((o, i) => { const aan = u.opdrachten[i], e = el('li', aan ? 'aan' : '', SOORTNAAM[o.soort]); e.append(el('span', 'stem', aan ? ': gehaald' : ': niet gehaald')); return e; })); $('keur').hidden = false; $('merktekst').textContent = u.keurmerken.join(', '); $('merktekst').hidden = !u.keurmerken.length; $('uitslag').classList.remove('race');
  $('racen').hidden = !kanRacen; $('racen').textContent = 'Versla jezelf'; $('nogeens').textContent = 'Nog een take'; $('uitslagstop').hidden = false; $('uitslag').hidden = false;
}

export function toonRace(r: Race, beste: number, record: boolean) {
  const gewonnen = r.tegen.filter(g => r.eind < g.tijd); $('uitslagkop').textContent = gewonnen.length === r.tegen.length ? 'Sneller dan de Meester' : gewonnen.length ? `Sneller dan ${naam(gewonnen.at(-1)!.naam)}` : 'Net te langzaam';
  $('uitslag').classList.remove('vol'); $('uitslagtake').textContent = 'Race tegen jezelf'; cancelAnimationFrame(teller); $('punten').textContent = nl(r.eind, 2); $('puntlabel').textContent = record ? 'Seconden, je snelste race' : `Seconden. Je snelste is ${nl(beste, 2)}`; $('keur').hidden = $('merktekst').hidden = true; $('uitslag').classList.add('race');
  $('regels').replaceChildren(...[...r.tegen.map(g => ({ naam: g.naam, tijd: g.tijd, jij: false })), { naam: 'Jij', tijd: r.eind, jij: true }].sort((a, b) => a.tijd - b.tijd).map(x => { const e = regel(x.naam, tijd(x.tijd)); if (x.jij) e.classList.add('jij'); return e; }), ...(r.gemist ? [regel('Gemiste poorten', `${r.gemist}, plus ${nl(r.gemist * tuning.race.straf)} s`)] : []));
  $('racen').hidden = false; $('racen').textContent = 'Nog een keer'; $('nogeens').textContent = 'Nieuwe take'; $('uitslagstop').hidden = false; $('uitslag').hidden = false;
}
/** De uitslag van een race met vrienden. Wordt bijgewerkt zolang er nog iemand vliegt. */
export function toonSamen(s: Samenrace, r: Race, beste: number, record: boolean) {
  const stand = s.stand, plek = s.plaats, n = stand.length, binnen = s.eind !== null; $('uitslagkop').textContent = !binnen ? 'Gestopt' : n === 1 ? 'Binnen' : s.klaar && plek === 1 ? 'Gewonnen' : `${plek}e van ${n}`;
  $('uitslagtake').textContent = s.klaar ? 'Samen racen' : 'Samen racen, er wordt nog gevlogen'; cancelAnimationFrame(teller); $('punten').textContent = binnen ? racetijd(s.eind!) : nl(r.eind, 1); $('puntlabel').textContent = !binnen ? 'Seconden gevlogen' : record ? 'Je snelste ronde' : `Je snelste is ${racetijd(beste)}`; $('keur').hidden = $('merktekst').hidden = true; $('uitslag').classList.add('race'); $('uitslag').classList.toggle('vol', n > 5);
  $('regels').replaceChildren(...stand.map((u, i) => { const e = regel(`${i + 1}  ${u.jij ? 'Jij' : u.naam}`, u.eind !== null ? racetijd(u.eind) : u.uit ? 'gestopt' : `poort ${u.poorten} van ${r.poorten.length}`, !u.uit), stip = el('i', 'stip8'); stip.style.setProperty('--k', css(u.kleur)); e.prepend(stip); if (u.jij) e.classList.add('jij'); return e; }), ...(r.gemist && n < 7 ? [regel('Gemiste poorten', `${r.gemist}, plus ${nl(r.gemist * tuning.race.straf)} s`)] : []));
  $('racen').hidden = true; $('nogeens').textContent = 'Nog een race'; $('uitslagstop').hidden = true; $('uitslag').hidden = false;
}
export const naam = (n: string) => (n === 'Je eigen take' ? 'je eigen take' : `de ${n}`);
