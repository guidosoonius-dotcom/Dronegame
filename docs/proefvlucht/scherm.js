// Verbindt de vlucht met de pagina: HUD, duimen, toetsen en knoppen.
const $ = id => document.getElementById(id), speler = $('speler'), nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
const tijd = s => { s = Math.max(0, s); return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); };
const TOTAAL = 902292, rustig = matchMedia('(prefers-reduced-motion: reduce)').matches, grof = matchMedia('(pointer: coarse)').matches;
let v = null, bezig = false, stijl = 0, geluid = true, meldKlok = 0, wasGewaarschuwd = false;

function meld(kop, sub, sec = 3) { const m = $('melding'); m.textContent = kop; if (sub) { const s = document.createElement('small'); s.textContent = sub; m.append(s); } m.hidden = false; clearTimeout(meldKlok); meldKlok = setTimeout(() => { m.hidden = true; }, sec * 1000); }
function vol(aan) { speler.classList.toggle('vol', aan); document.documentElement.style.overflow = aan ? 'hidden' : ''; draai(); }
function draai() { speler.classList.toggle('draai', speler.classList.contains('vol') && innerHeight > innerWidth); }
addEventListener('resize', draai);

const hud = {
  modus(m) { const speelt = m !== 'demo'; $('hb').hidden = $('hp').hidden = $('boven').hidden = !speelt; $('onder').hidden = speelt; $('uit').hidden = true; speler.classList.toggle('vliegt', speelt); $('blauw').style.opacity = 0; $('pijl').hidden = true; $('kd').hidden = true; $('cut').hidden = true; $('rl').style.opacity = $('rr').style.opacity = 0; $('dl').hidden = $('dr').hidden = !(speelt && grof); wasGewaarschuwd = false;
    if (m === 'take') meld('Breng het Stadhuis in beeld', grof ? 'Volg de gracht, steek de brug over en klim naar de toren' : 'Pijltjes sturen. W gas, S rem, Q andere stijl', 5); if (m === 'race') meld('Volg de gele poorten', 'Je ghost vliegt met je mee', 3); },
  stand(o) { $('hb').textContent = o.race ? nl(o.tijd + o.race.straf, 1) + ' s' : tijd(o.over);
    $('hp').textContent = o.race ? `${o.race.bij}/${o.race.van}` : nl(Math.round(o.punten)); const k = document.createElement('small'); k.textContent = o.race ? 'poorten' : `flow maal ${nl(o.flow, 1)}`; $('hp').append(k);
    const kracht = Math.max(0, Math.min(1, (3 - o.d) / 2.6)); $('rl').style.opacity = o.kant < -.15 ? kracht : 0; $('rr').style.opacity = o.kant > .15 ? kracht : 0; for (const r of [$('rl'), $('rr')]) r.style.background = o.d < .6 ? '#ffd34d' : '#fff';
    if (!o.race && o.over < 15 && !wasGewaarschuwd) { wasGewaarschuwd = true; $('blauw').style.opacity = .55; meld('De politie is bijna bij je', 'Nog 15 seconden', 3); } },
  kader(x, y, g, t) { const k = $('kd'); if (x === undefined) { k.hidden = true; return; } k.hidden = false; k.style.left = (x + 1) * 50 + '%'; k.style.top = (1 - y) * 50 + '%'; k.style.width = Math.min(46, g * 32) + '%'; k.firstChild.style.width = Math.min(1, t) * 100 + '%'; },
  kaartje(naam, feit) { meld(`${naam} in beeld, 250 punten`, feit[0].toUpperCase() + feit.slice(1), 3.5); },
  cut(a) { $('cut').hidden = !a; }, terug(n) { meld('Drie seconden terug', n ? `Nog ${n} keer deze take` : 'Dit was de laatste keer', 1.8); }, poort(mis) { if (mis) meld('Poort gemist', 'Twee seconden straf', 1.4); }, pijl(h) { const p = $('pijl'); p.hidden = h === null; if (h !== null) p.style.transform = `rotate(${h}rad)`; },
  uitslag(o) { klaar(); $('ut').textContent = o.reden === 'politie' ? 'Goedemiddag. Bent u de piloot?' : o.reden === 'crash' ? 'Voor de vierde keer CUT!' : 'Dat was de take'; $('up').textContent = [o.keur.length ? 'Keurmerk: ' + o.keur.join(', ') + '.' : 'Nog geen keurmerk.', o.kaartjes.length ? 'In beeld: ' + o.kaartjes.join(' en ') + '.' : ''].join(' ');
    lijst([['Score', nl(o.punten)], ['Rakelings gevlogen', nl(o.rakel) + ' m'], ['Dichtst langs steen', o.dichtst < 14 ? nl(o.dichtst, 2) + ' m' : 'niet'], ['Hoogste flow', 'maal ' + nl(o.flow, 1)]]); $('race').hidden = !o.racen; $('race').textContent = 'Race je eigen lijn'; },
  raceUitslag(o) { klaar(); const w = o.jij < o.ghost; $('ut').textContent = w ? 'Sneller dan jezelf' : 'Je ghost was sneller'; $('up').textContent = o.gemist ? `${o.gemist} van ${o.poorten} poorten gemist, dat kostte ${o.gemist * 2} seconden.` : `Alle ${o.poorten} poorten geraakt.`; lijst([['Jij', nl(o.jij, 2) + ' s'], ['Ghost', nl(o.ghost, 2) + ' s'], ['Verschil', nl(Math.abs(o.jij - o.ghost), 2) + ' s']]); $('race').hidden = false; $('race').textContent = 'Nog een race'; },
};
function klaar() { hud.kader(); $('uit').hidden = false; $('hb').hidden = $('hp').hidden = $('boven').hidden = $('dl').hidden = $('dr').hidden = $('melding').hidden = $('pijl').hidden = true; $('blauw').style.opacity = $('rl').style.opacity = $('rr').style.opacity = 0; speler.classList.remove('vliegt'); loslaten(); }
function lijst(r) { $('ud').replaceChildren(...r.map(([a, b]) => { const d = document.createElement('div'), t = document.createElement('dt'), w = document.createElement('dd'); t.textContent = a; w.textContent = b; d.append(t, w); return d; })); }
function zetStijl(n) { stijl = n; v.stijl(n); for (const b of $('stijl').children) b.setAttribute('aria-pressed', +b.dataset.n === n); }
const speelt = () => v && (v.modus === 'take' || v.modus === 'race');

// duimen (en slepen met de muis)
const vingers = new Map(), kromme = x => Math.sign(x) * Math.min(1, Math.abs(x)) ** 1.35;
function lokaal(e) { const r = speler.getBoundingClientRect(); return speler.classList.contains('draai') ? { x: e.clientY - r.top, y: r.right - e.clientX, b: r.height } : { x: e.clientX - r.left, y: e.clientY - r.top, b: r.width }; }
function loslaten() { vingers.clear(); if (v) Object.assign(v.inp, { bocht: 0, hoogte: 0, gas: 0, rem: 0 }); toetsen.clear(); $('s1').hidden = $('s2').hidden = true; }
speler.addEventListener('pointerdown', e => { if (!speelt() || e.target.closest('button')) return; e.preventDefault(); speler.setPointerCapture(e.pointerId); const p = lokaal(e), links = e.pointerType === 'mouse' || p.x < p.b / 2, s = $(links ? 's1' : 's2'); vingers.set(e.pointerId, { x: p.x, y: p.y, links, s }); s.style.left = p.x + 'px'; s.style.top = p.y + 'px'; s.hidden = false; s.firstChild.style.transform = ''; $(links ? 'dl' : 'dr').hidden = true; });
speler.addEventListener('pointermove', e => { const f = vingers.get(e.pointerId); if (!f) return; const p = lokaal(e), R = 58, l = Math.hypot(p.x - f.x, p.y - f.y), k = l > R ? R / l : 1, dx = (p.x - f.x) * k, dy = (p.y - f.y) * k; f.s.firstChild.style.transform = `translate(${f.links ? dx : 0}px,${dy}px)`;
  if (f.links) { v.inp.bocht = kromme(dx / R); v.inp.hoogte = kromme(-dy / R); } else { v.inp.gas = Math.max(0, -dy / R); v.inp.rem = Math.max(0, dy / R); } });
for (const t of ['pointerup', 'pointercancel']) speler.addEventListener(t, e => { const f = vingers.get(e.pointerId); if (!f) return; vingers.delete(e.pointerId); f.s.hidden = true; if (f.links) v.inp.bocht = v.inp.hoogte = 0; else v.inp.gas = v.inp.rem = 0; });
speler.addEventListener('contextmenu', e => { if (speelt()) e.preventDefault(); });

// toetsen
const toetsen = new Set(), KNOP = { ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r', ArrowUp: 'o', ArrowDown: 'n', w: 'g', ' ': 'g', s: 'b' };
function lees() { const h = k => toetsen.has(k) ? 1 : 0; Object.assign(v.inp, { bocht: h('r') - h('l'), hoogte: h('o') - h('n'), gas: h('g'), rem: h('b') }); }
addEventListener('keydown', e => { if (!speelt() || e.ctrlKey || e.metaKey || e.altKey) return; const t = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (t === 'q' && !e.repeat) return zetStijl((stijl + 1) % 3); if (t === 'Escape') return $('stop').click(); const k = KNOP[t]; if (!k) return; e.preventDefault(); toetsen.add(k); lees(); });
addEventListener('keyup', e => { const k = KNOP[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k && v && toetsen.delete(k) && speelt()) lees(); });
addEventListener('blur', () => { if (v) loslaten(); });

function begin(wat) { if (grof) vol(true); else speler.scrollIntoView({ block: 'center' }); loslaten(); speler.focus({ preventScroll: true }); document.activeElement?.blur?.(); v[wat](); }
$('start').onclick = () => begin('take'); $('weer').onclick = () => begin('take'); $('race').onclick = () => begin('race');
$('dicht').onclick = () => { vol(false); v.demo(); }; $('stop').onclick = () => { const r = v.modus === 'race'; v.stop(); if (r) vol(false); }; $('wissel').onclick = () => zetStijl((stijl + 1) % 3);
$('stijl').onclick = e => { if (e.target.dataset.n) zetStijl(+e.target.dataset.n); };
$('geluid').onclick = () => { geluid = !geluid; v.geluid(geluid); $('geluid').textContent = geluid ? 'Geluid aan' : 'Geluid uit'; $('geluid').setAttribute('aria-pressed', geluid); };

// pas laden als de speler in de buurt van het scherm komt
async function laad() { if (bezig) return; bezig = true; let n = 0;
  try { const { startVlucht } = await import('./vlucht.js'); v = await startVlucht({ doek: $('doek'), hud, stijl, rustig, voortgang(b) { n += b; $('balk').value = n / TOTAAL; $('laadtekst').textContent = `Gouda laden, ${nl(n / 1e6, 1)} van ${nl(TOTAAL / 1e6, 1)} MB`; } }); $('laad').hidden = true; hud.modus('demo'); globalThis.vlucht = v; }
  catch (e) { console.error(e); $('doek').hidden = true; $('balk').hidden = true; $('laadtekst').textContent = 'De 3D-vlucht start niet in deze browser. Je ziet een schermbeeld uit de proefvlucht.'; } }
const kijker = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { kijker.disconnect(); laad(); } }, { rootMargin: '700px' }); kijker.observe(speler);
