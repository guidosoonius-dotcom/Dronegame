// De uitslag van een take of race, naast de herhaling die doorloopt.
import type { Race } from '../spel/race';
import type { Samenrace } from '../spel/samen';
import type { Uitslag } from '../spel/take';
import { tuning } from '../tuning';
import { SOORTNAAM, type Opdracht } from '../spel/opdrachten';
import { css } from '../spel/kleuren';
import { heet, rang, zeg } from '../taal';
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

const KOP = { accu: zeg('De accu is leeg', 'The battery is empty'), zelf: zeg('Dat staat erop', 'That\'s a wrap'), crash: 'CUT!' };
const GEMIST = zeg('Gemiste poorten', 'Missed gates');
const ALLES = 4; // Eén take, Loop, Drie hoogtes en Nette piloot

export function toonTake(u: Uitslag, naam: string, record: boolean, kanRacen: boolean, opdrachten: Opdracht[]) {
  $('uitslagkop').textContent = KOP[u.reden]; $('uitslagtake').textContent = `${naam}, ${nl(u.meters)} m in ${nl(u.duur, 0)} s`; telOp(u.punten); $('puntlabel').textContent = record ? zeg('Je beste take', 'Your best take') : '';
  $('regels').replaceChildren(
    regel(zeg('Rakel', 'Close calls'), nl(u.rakel)), regel(zeg('Kader', 'Framing'), nl(u.kader), u.kader > 0), regel(zeg('Doorgang', 'Gaps'), nl(u.doorgang), u.doorgang > 0), regel(zeg('Eindshot', 'Final shot'), nl(u.slot), u.slot > 0),
    regel(zeg('Opdrachten', 'Missions'), nl(u.bonus), u.bonus > 0), regel(zeg('Keurmerken', 'Badges'), `${u.keurmerken.length} ${zeg('van', 'of')} ${ALLES}`, u.keurmerken.length > 0));
  $('keur').replaceChildren(...opdrachten.map((o, i) => { const aan = u.opdrachten[i], e = el('li', aan ? 'aan' : '', SOORTNAAM[o.soort]); e.append(el('span', 'stem', aan ? zeg(': gehaald', ': complete') : zeg(': niet gehaald', ': not complete'))); return e; })); $('keur').hidden = false; $('merktekst').textContent = u.keurmerken.join(', '); $('merktekst').hidden = !u.keurmerken.length; $('uitslag').classList.remove('race');
  $('racen').hidden = !kanRacen; $('racen').textContent = zeg('Versla jezelf', 'Beat yourself'); $('nogeens').textContent = zeg('Nog een take', 'Another take'); $('uitslagstop').hidden = false; $('uitslag').hidden = false;
}

export function toonRace(r: Race, beste: number, record: boolean) {
  const gewonnen = r.tegen.filter(g => r.eind < g.tijd); $('uitslagkop').textContent = gewonnen.length === r.tegen.length ? `${zeg('Sneller dan', 'Faster than')} ${naam('Meester')}` : gewonnen.length ? `${zeg('Sneller dan', 'Faster than')} ${naam(gewonnen.at(-1)!.naam)}` : zeg('Net te langzaam', 'Just too slow');
  $('uitslag').classList.remove('vol'); $('uitslagtake').textContent = zeg('Race tegen jezelf', 'Race against yourself'); cancelAnimationFrame(teller); $('punten').textContent = nl(r.eind, 2); $('puntlabel').textContent = record ? zeg('Seconden, je snelste race', 'Seconds, your fastest race') : `${zeg('Seconden. Je snelste is', 'Seconds. Your fastest is')} ${nl(beste, 2)}`; $('keur').hidden = $('merktekst').hidden = true; $('uitslag').classList.add('race');
  $('regels').replaceChildren(...[...r.tegen.map(g => ({ naam: heet(g.naam), tijd: g.tijd, jij: false })), { naam: zeg('Jij', 'You'), tijd: r.eind, jij: true }].sort((a, b) => a.tijd - b.tijd).map(x => { const e = regel(x.naam, tijd(x.tijd)); if (x.jij) e.classList.add('jij'); return e; }), ...(r.gemist ? [regel(GEMIST, `${r.gemist}, plus ${nl(r.gemist * tuning.race.straf)} s`)] : []));
  $('racen').hidden = false; $('racen').textContent = zeg('Nog een keer', 'Once more'); $('nogeens').textContent = zeg('Nieuwe take', 'New take'); $('uitslagstop').hidden = false; $('uitslag').hidden = false;
}
/** De uitslag van een race met vrienden. Wordt bijgewerkt zolang er nog iemand vliegt. */
export function toonSamen(s: Samenrace, r: Race, beste: number, record: boolean) {
  const stand = s.stand, plek = s.plaats, n = stand.length, binnen = s.eind !== null; $('uitslagkop').textContent = !binnen ? zeg('Gestopt', 'Stopped') : n === 1 ? zeg('Binnen', 'Finished') : s.klaar && plek === 1 ? zeg('Gewonnen', 'You won') : `${rang(plek)} ${zeg('van', 'of')} ${n}`;
  $('uitslagtake').textContent = s.klaar ? zeg('Samen racen', 'Race together') : zeg('Samen racen, er wordt nog gevlogen', 'Race together, others are still flying'); cancelAnimationFrame(teller); $('punten').textContent = binnen ? racetijd(s.eind!) : nl(r.eind, 1); $('puntlabel').textContent = !binnen ? zeg('Seconden gevlogen', 'Seconds flown') : record ? zeg('Je snelste ronde', 'Your fastest lap') : `${zeg('Je snelste is', 'Your fastest is')} ${racetijd(beste)}`; $('keur').hidden = $('merktekst').hidden = true; $('uitslag').classList.add('race'); $('uitslag').classList.toggle('vol', n > 5);
  $('regels').replaceChildren(...stand.map((u, i) => { const e = regel(`${i + 1}  ${u.jij ? zeg('Jij', 'You') : u.naam}`, u.eind !== null ? racetijd(u.eind) : u.uit ? zeg('gestopt', 'stopped') : `${zeg('poort', 'gate')} ${u.poorten} ${zeg('van', 'of')} ${r.poorten.length}`, !u.uit), stip = el('i', 'stip8'); stip.style.setProperty('--k', css(u.kleur)); e.prepend(stip); if (u.jij) e.classList.add('jij'); return e; }), ...(r.gemist && n < 7 ? [regel(GEMIST, `${r.gemist}, plus ${nl(r.gemist * tuning.race.straf)} s`)] : []));
  $('racen').hidden = true; $('nogeens').textContent = zeg('Nog een race', 'Another race'); $('uitslagstop').hidden = true; $('uitslag').hidden = false;
}
export const naam = (n: string) => (n === 'Je eigen take' ? zeg('je eigen take', 'your own take') : `${zeg('de', 'the')} ${heet(n)}`);
