// De uitslag van een take of race, naast de herhaling die doorloopt.
import type { Race } from '../spel/race';
import { klappers, type Uitslag } from '../spel/take';
import { tuning } from '../tuning';
import { $, nl } from './hud';

const el = (soort: string, klasse: string, tekst = '') => { const e = document.createElement(soort); if (klasse) e.className = klasse; e.textContent = tekst; return e; };
const regel = (naam: string, waarde: string, aan = true) => { const r = el('div', aan ? 'regel' : 'regel uit'); r.append(el('span', '', naam), el('b', '', waarde)); return r; };
const tijd = (s: number) => `${nl(Math.max(0, s), 2)} s`;

let teller = 0;
function telOp(doel: number) { // de punten lopen op, tenzij iemand rust wil
  cancelAnimationFrame(teller); const b = $('punten'), van = performance.now(), duur = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1100;
  const tik = () => { const k = duur ? Math.min(1, (performance.now() - van) / duur) : 1; b.textContent = nl(Math.round(doel * (1 - (1 - k) ** 3))); if (k < 1) teller = requestAnimationFrame(tik); }; tik();
}

const KOP = { politie: 'De zon is onder', accu: 'De accu is leeg', zelf: 'Dat staat erop', crash: 'CUT!' } as const;
const ALLES = ['Eén take', 'Loop', 'Drie hoogtes', 'Nette piloot'];

export function toonTake(u: Uitslag, nummer: number, record: boolean, kanRacen: boolean) {
  $('uitslagkop').textContent = KOP[u.reden]; $('uitslagtake').textContent = `Take ${nummer}`; telOp(u.punten); $('puntlabel').textContent = record ? 'punten, je beste shot' : 'punten';
  const n = klappers(u.punten); $('klappers').replaceChildren(...tuning.take.klappers.map((_, i) => el('i', i < n ? 'aan' : ''))); $('klappers').setAttribute('aria-label', `${n} van de 5 klappers`); $('klappers').hidden = false;
  $('regels').replaceChildren(
    regel('Rakel', nl(u.rakel)), regel('Kader', nl(u.kader), u.kader > 0), regel('Doorgang', nl(u.doorgang), u.doorgang > 0), regel('Eindshot', nl(u.slot), u.slot > 0),
    regel('Dichtst bij een gevel', u.dichtst < 20 ? `${nl(Math.round(u.dichtst * 100))} cm` : 'ver weg'), regel('Gevlogen', `${nl(u.meters)} m in ${nl(u.duur, 0)} s`));
  $('keur').replaceChildren(...ALLES.map(k => el('li', u.keurmerken.includes(k) ? 'aan' : '', k))); $('keur').hidden = false;
  $('racen').hidden = !kanRacen; $('racen').textContent = 'Race je eigen lijn'; $('nogeens').textContent = 'Nog een take'; $('uitslag').hidden = false;
}

export function toonRace(r: Race, beste: number, record: boolean) {
  const gewonnen = r.tegen.filter(g => r.eind < g.tijd); $('uitslagkop').textContent = gewonnen.length === r.tegen.length ? 'Sneller dan de Meester' : gewonnen.length ? `Sneller dan ${naam(gewonnen.at(-1)!.naam)}` : 'Net te langzaam';
  $('uitslagtake').textContent = 'Race'; cancelAnimationFrame(teller); $('punten').textContent = nl(r.eind, 2); $('puntlabel').textContent = record ? 'seconden, je snelste' : `seconden, je snelste is ${nl(beste, 2)}`; $('klappers').hidden = true; $('keur').hidden = true;
  $('regels').replaceChildren(...[...r.tegen.map(g => ({ naam: g.naam, tijd: g.tijd, jij: false })), { naam: 'Jij', tijd: r.eind, jij: true }].sort((a, b) => a.tijd - b.tijd).map(x => { const e = regel(x.naam, tijd(x.tijd)); if (x.jij) e.classList.add('jij'); return e; }), regel('Gemiste poorten', r.gemist ? `${r.gemist}, plus ${nl(r.gemist * tuning.race.straf)} s` : 'geen', r.gemist > 0));
  $('racen').hidden = false; $('racen').textContent = 'Nog een race'; $('nogeens').textContent = 'Nieuwe take'; $('uitslag').hidden = false;
}
export const naam = (n: string) => (n === 'Je eigen take' ? 'je eigen take' : `de ${n}`);
