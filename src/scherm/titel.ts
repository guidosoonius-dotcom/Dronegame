// De titel. Een kleine drone komt van links over de rode lijn aanvliegen, scheert rakelings tussen de letters door, tikt de punt van de i weg en gaat zelf op die plek hangen.
// Alles beweegt met transform en dekking via de browser: dat loopt soepel door terwijl de stad nog wordt gebouwd. De maten zijn in em, dus de titel mag elke grootte hebben.
const WOORD = [...'Rakelıngs'], I = WOORD.indexOf('ı'), LINKS = 1.9, BOVEN = 0.5, HOOG = 0.05, KOMT = 1500; // de lijn begint `LINKS` em voor de R, buiten beeld; de drone hangt op `HOOG` em
const DRONE = '<svg viewBox="-25 -11 50 21" aria-hidden="true"><path d="M-6-2.8Q0-5.6 6-2.8L7.6 1.9Q0 5.4-7.6 1.9ZM-16-3.4L-5-1.8V.6L-16-1.2ZM16-3.4L5-1.8V.6L16-1.2ZM-17-6.6h2.4v5h-2.4ZM14.6-6.6h2.4v5h-2.4Z"/><path class="poot" d="M-5 2.8L-7.4 7.4M5 2.8L7.4 7.4"/></svg><i></i><i></i>';
const klem = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), maak = (soort: string, klas: string, binnen = '') => { const e = document.createElement(soort); e.className = klas; e.innerHTML = binnen; return e; };

export class Titel {
  private readonly h: HTMLElement; private readonly letters: HTMLElement[]; private readonly lijn = maak('span', 'titellijn', '<svg aria-hidden="true"><path/></svg>'); private readonly stip = maak('i', 'titelstip'); private readonly drone = maak('span', 'titeldrone', `<span>${DRONE}</span>`);
  private midden: number[] = []; private bezig = 0; private rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(h: HTMLElement) {
    this.h = h; this.letters = WOORD.map((l, i) => { const e = maak('i', i % 2 ? 'achter' : 'voor'); e.textContent = l; return e; }); // om en om voor en achter de lijn langs: zo weeft hij erdoorheen
    const woord = maak('span', 'woord'); woord.append(...this.letters); for (const e of [woord, this.lijn, this.stip, this.drone]) e.setAttribute('aria-hidden', 'true'); h.setAttribute('aria-label', 'Rakelings'); h.replaceChildren(woord, this.lijn, this.stip, this.drone);
    h.classList.add('wacht'); void Promise.race([document.fonts.load('100px Federo', 'Rakelıngs'), new Promise(r => setTimeout(r, 1200))]).then(() => { this.meet(); h.classList.remove('wacht'); if (this.rustig) h.classList.add('rust'); else this.kom(); });
    void document.fonts.ready.then(() => this.meet()); h.addEventListener('click', () => this.lus()); if (!this.rustig) setInterval(() => { if (!document.hidden && h.offsetWidth && !h.closest('.dicht')) this.lus(); }, 13000);
  }

  /** Waar de letters staan, en de lijn die er zo doorheen past. */
  private meet() {
    const em = parseFloat(getComputedStyle(this.h).fontSize); if (!this.h.offsetWidth) return; this.midden = this.letters.map(l => (l.offsetLeft + l.offsetWidth / 2) / em); const ix = this.midden[I];
    this.h.style.setProperty('--ix', `${ix.toFixed(3)}em`); const svg = this.lijn.firstElementChild!, B = ix + LINKS; this.lijn.style.width = `${B}em`; svg.setAttribute('viewBox', `0 0 ${(B * 100).toFixed(1)} ${(BOVEN + 1) * 100}`); (svg as SVGElement).style.width = `${B}em`;
    const rand = (kant: number) => Array.from({ length: 121 }, (_, i) => { const x = (i / 120) * B - LINKS, hel = (this.y(x + 0.01) - this.y(x - 0.01)) / 0.02, d = (kant * (0.034 - 0.022 * (i / 120))) / Math.hypot(1, hel); return `${((x + LINKS - hel * d) * 100).toFixed(1)} ${((this.y(x) + d + BOVEN) * 100).toFixed(1)}`; });
    svg.firstElementChild!.setAttribute('d', `M${[...rand(1), ...rand(-1).reverse()].join('L')}Z`); // vooraan dik, bij de drone dun: zo vliegt hij de diepte in
  }
  /** Hoogte van de lijn op `x`: een golf door R, a, k, e en l, die op de i omhoogkomt. */
  private y(x: number) {
    const m = this.midden, P = [[-LINKS - 1, 0.95], [-LINKS, 0.93], [m[0] - 0.55, 0.86], [m[0], 0.62], [m[1], 0.55], [m[2], 0.7], [m[3], 0.7], [m[4], 0.34], [m[I], HOOG + 0.04], [m[I] + 0.3, -0.1]]; let i = 1; while (i < P.length - 3 && x > P[i + 1][0]) i++;
    const [a, b, c, d] = [P[i - 1], P[i], P[i + 1], P[i + 2]], h = c[0] - b[0], u = klem((x - b[0]) / h, 0, 1), p = ((c[1] - a[1]) / (c[0] - a[0])) * h, q = ((d[1] - b[1]) / (d[0] - b[0])) * h; return b[1] * (2 * u ** 3 - 3 * u * u + 1) + p * (u ** 3 - 2 * u * u + u) + c[1] * (3 * u * u - 2 * u ** 3) + q * (u ** 3 - u * u);
  }

  /** De drone komt binnen. */
  kom() {
    const ix = this.midden[I], B = ix + LINKS, N = 40, gang = (k: number) => 1 - (1 - k) ** 1.7, x = (k: number) => -LINKS + B * gang(k), wanneer = (m: number) => { let k = 0; while (k < 1 && x(k) < m) k += 0.01; return k * KOMT; }, S = Array.from({ length: N + 1 }, (_, i) => i / N), T = KOMT + 700, stil = { duration: KOMT, fill: 'backwards' as const }; this.bezig = performance.now() + T + 900;
    const bij = S.map(k => { const q = x(k), hel = Math.atan((this.y(q + 0.05) - this.y(q - 0.05)) / 0.1); return { offset: (k * KOMT) / T, transform: `translate(${(q - ix).toFixed(3)}em,${(this.y(q) - HOOG).toFixed(3)}em) rotate(${klem(hel * 40 + 9 * (1 - k), -34, 30).toFixed(1)}deg)` }; });
    this.drone.animate([...bij, { offset: (KOMT + 160) / T, transform: 'translate(.05em,-.13em) rotate(-14deg)' }, { offset: (KOMT + 400) / T, transform: 'translate(-.02em,.02em) rotate(7deg)' }, { offset: 1, transform: 'none' }], { duration: T, fill: 'backwards' });
    this.lijn.animate(S.map(k => ({ offset: k, transform: `translateX(${(x(k) - ix).toFixed(3)}em)` })), stil); this.lijn.firstElementChild!.animate(S.map(k => ({ offset: k, transform: `translateX(${(ix - x(k)).toFixed(3)}em)` })), stil); // het venster schuift open, de lijn zelf blijft op zijn plek
    this.letters.forEach((l, i) => { if (i < I) this.wijk(l, wanneer(this.midden[i]) - 60, 1); });
    this.wijk(this.letters[I], KOMT - 40, 0.8); this.tik(KOMT);
  }
  /** Een letter buigt mee met de wind van de rotors. */
  private wijk(l: HTMLElement, delay: number, m: number) { l.animate([{ transform: 'none' }, { offset: 0.2, transform: `translate(${0.035 * m}em,0) rotate(${7 * m}deg) skewX(${-5 * m}deg)` }, { offset: 0.45, transform: `rotate(${-3.4 * m}deg)` }, { offset: 0.7, transform: `rotate(${1.4 * m}deg)` }, { transform: 'none' }], { duration: 850, delay, easing: 'ease-out' }); }
  /** De punt van de i stuitert over de n, de g en de s en valt van de titel af. */
  private tik(delay: number) {
    const m = this.midden, ix = m[I], L = [[ix, 0], [m[I + 1], 0.13], [m[I + 2], 0.13], [m[I + 3], 0.13], [m[I + 3] + 0.75, 1.5]], op = [0.34, 0.2, 0.13, 0.12], K: Keyframe[] = []; let nu = 0; const duur = [330, 250, 210, 520], som = duur.reduce((a, b) => a + b);
    L.slice(1).forEach((b, i) => { const a = L[i]; for (let j = i ? 1 : 0; j <= 8; j++) { const u = j / 8, y = a[1] + (b[1] - a[1]) * u * (i === 3 ? u : 1) - 4 * op[i] * u * (1 - u); K.push({ offset: (nu + u * duur[i]) / som, transform: `translate(${(a[0] + (b[0] - a[0]) * u - ix).toFixed(3)}em,${y.toFixed(3)}em)`, opacity: i === 3 ? klem(2.4 - 2.4 * u, 0, 1) : 1 }); } nu += duur[i]; if (i < 3) this.letters[I + 1 + i].animate([{ transform: 'none' }, { offset: 0.3, transform: 'translateY(.05em) scale(1.03,.94)' }, { offset: 0.65, transform: 'translateY(-.012em) scale(.99,1.02)' }, { transform: 'none' }], { duration: 380, delay: delay + nu - 30 }); });
    this.stip.animate(K, { duration: som, delay, fill: 'backwards' }); // daarna is hij weg: in rust heeft de titel alleen de drone
  }
  /** Een looping tussen de letters door, zoals een FPV-piloot die maakt. */
  lus() {
    if (this.rustig || performance.now() < this.bezig || !this.midden.length) return; const N = 32, R = 0.36; this.bezig = performance.now() + 1500;
    this.drone.animate(Array.from({ length: N + 1 }, (_, i) => { const k = i / N, h = (k + (k * k * (3 - 2 * k) - k) * 0.7) * Math.PI * 2; return { offset: k, transform: `translate(${(R * 1.25 * Math.sin(h)).toFixed(3)}em,${(R * (1 - Math.cos(h))).toFixed(3)}em) rotate(${((h * 180) / Math.PI).toFixed(1)}deg)` }; }), { duration: 1250 });
    [[I + 1, 180], [I + 2, 260], [I, 520], [I - 1, 760]].forEach(([i, t], j) => this.wijk(this.letters[i], t, j > 1 ? -0.9 : 0.8));
  }
}
