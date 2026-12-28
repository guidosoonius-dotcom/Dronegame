// Het teken van elke soort opdracht: hetzelfde rondje in het routemenu, boven in beeld, op de bordjes in de lucht en op de uitslag.
import type { Soort } from '../spel/opdrachten';

const SVG = 'http://www.w3.org/2000/svg';
const TEKEN: Record<Soort | 'klaar', string> = { iconen: 'M7 10V7H10M14 7H17V10M17 14V17H14M10 17H7V14', precies: 'M7 6V18M17 6V18M12 8V16M10 14L12 16L14 14', film: 'M7 9H14V15H7ZM14 11.5L18 9.5V14.5L14 12.5', klaar: 'M7 12.5L10.6 16L17.2 8.6' };
/** Een rond teken per opdracht; gevuld met een vinkje als hij gehaald is. */
export function teken(soort: Soort, klaar = false) {
  const s = document.createElementNS(SVG, 'svg'), c = document.createElementNS(SVG, 'circle'), p = document.createElementNS(SVG, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', klaar ? 'teken klaar' : 'teken');
  for (const [k, v] of [['cx', '12'], ['cy', '12'], ['r', '10.8']]) c.setAttribute(k, v); p.setAttribute('d', TEKEN[klaar ? 'klaar' : soort]); s.append(c, p); return s;
}
