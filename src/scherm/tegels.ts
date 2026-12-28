// De routes naast elkaar als tegels, om uit te kiezen: op elke tegel de vorm van de route zelf als rood lijntje, met de korte naam eronder. In het routemenu, op het scorebord en in de racekamer staat dezelfde rij.
// Heeft een stad niveaus, dan staan de tegels per niveau bij elkaar onder de naam ervan, en loopt de rij door over de hele breedte.
import { PLAATS } from '../plaats';
import { BANEN, KORT, type Baan } from '../route';

const SVG = 'http://www.w3.org/2000/svg', B = 44, H = 30, RAND = 3;
/** De route van bovenaf met het noorden boven, passend gemaakt in het tegeltje. Het eerste punt is de start. */
export function vorm(b: Baan): [x: number, y: number][] {
  const p = b.lijn.getSpacedPoints(80), x = p.map(q => q.x), z = p.map(q => q.z), [x0, x1, z0, z1] = [Math.min(...x), Math.max(...x), Math.min(...z), Math.max(...z)], m = Math.min((B - 2 * RAND) / (x1 - x0), (H - 2 * RAND) / (z1 - z0));
  return p.map(q => [(q.x - (x0 + x1) / 2) * m + B / 2, (q.z - (z0 + z1) / 2) * m + H / 2]);
}
export function tekening(b: Baan) {
  const s = document.createElementNS(SVG, 'svg'), lijn = document.createElementNS(SVG, 'path'), start = document.createElementNS(SVG, 'circle'), v = vorm(b); s.setAttribute('viewBox', `0 0 ${B} ${H}`); s.setAttribute('aria-hidden', 'true');
  lijn.setAttribute('d', `M${v.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`); lijn.setAttribute('pathLength', '1'); start.setAttribute('cx', v[0][0].toFixed(1)); start.setAttribute('cy', v[0][1].toFixed(1)); start.setAttribute('r', '3'); s.append(lijn, start); return s;
}
/** Zet in `rij` een tegel per route. `onder` is wat er per route nog onder de naam komt. */
export function tegels(rij: HTMLElement, kies: (b: Baan) => void, onder?: (b: Baan) => Node) {
  const knoppen = BANEN.map((b, i) => { const k = document.createElement('button'), n = document.createElement('span'); k.style.setProperty('--i', String(i)); n.textContent = KORT[b.id]; k.append(tekening(b), n); if (onder) k.append(onder(b)); k.onclick = () => kies(b); return k; });
  rij.classList.toggle('niveaus', PLAATS.niveaus.length > 0); if (!PLAATS.niveaus.length) { rij.replaceChildren(...knoppen); return; }
  rij.replaceChildren(...PLAATS.niveaus.map((n, i) => { const g = document.createElement('div'), kop = document.createElement('h4'), hoe = document.createElement('small'), r = document.createElement('div'); hoe.textContent = n.hoe; kop.append(`${n.naam} `, hoe); kop.id = `${rij.id}${i}`; g.setAttribute('role', 'group'); g.setAttribute('aria-labelledby', kop.id); r.append(...knoppen.filter((_, j) => BANEN[j].niveau === i)); g.append(kop, r); return g; }));
}
/** De knoppen in de volgorde van BANEN, met of zonder niveaus. */
export const knoppenIn = (rij: HTMLElement) => [...rij.querySelectorAll('button')];
/** Welke tegel gekozen is; de knoppen blijven staan, dan blijft ook de focus. `vast`: je mag nu niet kiezen. */
export const gekozen = (rij: HTMLElement, b: Baan, vast = false) => knoppenIn(rij).forEach((k, i) => { k.setAttribute('aria-pressed', String(BANEN[i] === b)); k.disabled = vast; });
