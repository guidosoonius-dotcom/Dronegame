import '@fontsource-variable/sofia-sans';
import '@fontsource-variable/sofia-sans-extra-condensed';
import '@fontsource-variable/sofia-sans-extra-condensed/wght-italic.css';
import './stijl.css';
import { Vector3 } from 'three';
import { Beeld, type Oog } from './beeld/beeld';
import { Beeldtijden, Kwaliteit } from './beeld/kwaliteit';
import { Geluid } from './geluid';
import { nieuweActies } from './invoer/acties';
import { Duimen, type Besturing } from './invoer/duimen';
import { maakNulstand, naarActies, standUitZwaartekracht, uitslag, type Nulstand } from './invoer/hoeken';
import { Kantel } from './invoer/kantel';
import { Toetsen } from './invoer/toetsen';
import { bewaar, lees } from './opslag';
import { route, routeLengte, start } from './route';
import { Draai } from './scherm/draai';
import { $, hud, lampjes, nl } from './scherm/hud';
import { koppelPanelen } from './scherm/panelen';
import { maakOmgeving } from './sim/botsing';
import { nieuweToestand, stap, zetNeer, zweef, type Omgeving } from './sim/vlucht';
import { hangLichtjes, Teller } from './spel/lichtjes';
import { gehaald, noteer, stand as rondeStand, zonderCrash, type Ronde } from './spel/proef';
import { laadStad } from './stad/laden';
import { tuning } from './tuning';

type Fase = 'menu' | 'aanloop' | 'vliegt' | 'cut' | 'pauze' | 'klaar';

const bewaard = lees(), rustig = matchMedia('(prefers-reduced-motion: reduce)').matches, grof = navigator.maxTouchPoints > 0;
const kantel = new Kantel(), geluid = new Geluid(), acties = nieuweActies(tuning.duim.vlot), t = nieuweToestand(), tijden = new Beeldtijden();
const kwaliteit = new Kwaliteit(devicePixelRatio || 1), DT = 1 / tuning.ritme.hz;
const oog: Oog = { pos: new Vector3(), yaw: 0, rol: 0, klim: 0, vaart: 0, schok: 0 }, vorige = { pos: new Vector3(), yaw: 0, rol: 0, klim: 0 };

let stil = false; // voor schermbeelden: de lus staat stil
let beeld: Beeld, omgeving: Omgeving, teller: Teller;
let fase: Fase = 'menu', besturing: Besturing = 'duimen', ronde: Ronde | null = null, nul: Nulstand | null = null;
let tijd = 0, rest = 0, faseTijd = 0, stilTijd = 0, rustPunt: readonly number[] = [0, 0, 0], klok = 0, vorigNu = 0, demoWeg = 0, uitlegAf = false, hervat = false, zonderKantel = '', meterTijd = 0, sensorOud = 0;

const actief = () => fase === 'vliegt' || fase === 'aanloop' || fase === 'cut';
const draai = new Draai($('spel'), () => kantel.u, omgeklapt => { maat(); if (omgeklapt && fase === 'vliegt') pauzeer(); });
const duimen = new Duimen({ vlak: $('spel'), stippen: [$('stipL'), $('stipR')], lokaal: e => draai.lokaal(e), actief, tweeTik: () => zetNul() });
const toetsen = new Toetsen(actief, () => naarMenu());

function maat() { beeld?.maat(draai.breed, draai.hoog, kwaliteit.px, kwaliteit.trap.mooi); }
function naarFase(f: Fase) { fase = f; faseTijd = 0; $('spel').classList.toggle('vliegt', actief()); }

// ---- invoer: één lijstje acties, wie het ook vult
function leesInvoer() {
  const d = duimen.stand, k = toetsen.stand;
  Object.assign(acties, { ...d, rol: null, vlot: tuning.duim.vlot });
  if (besturing === 'kantelen' && kantel.u) {
    const h = uitslag(kantel.u, draai.stand, nul ?? maakNulstand(kantel.u, draai.stand));
    Object.assign(acties, naarActies(h, bewaard.gevoeligheid, bewaard.omgekeerd), { vlot: tuning.kantel.vlot });
  }
  if (toetsen.bezig) Object.assign(acties, k, { rol: null, vlot: tuning.toets.vlot });
}
function zetNul() {
  if (besturing !== 'kantelen' || !kantel.u || fase !== 'vliegt') return;
  nul = maakNulstand(kantel.u, draai.stand); hud.meld('Nulstand gezet', 1.2);
}

// ---- verloop
let wakker: WakeLockSentinel | null = null;
async function blijfWakker() { try { wakker = (await navigator.wakeLock?.request('screen')) ?? null; } catch { wakker = null; } } // bij kantelen raakt niemand het scherm aan

async function begin(b: Besturing, r: Ronde | null) {
  geluid.aan = bewaard.geluid; geluid.start(); // geluid en sensor mogen alleen vanuit deze tik
  if (b === 'kantelen') {
    const toegang = await kantel.vraag();
    if (toegang !== 'ja') {
      zonderKantel = toegang === 'geweigerd' ? 'Kantelen is niet toegestaan. Sluit deze pagina, open hem opnieuw en kies Sta toe.' : 'Dit toestel geeft geen beweging door aan de browser.';
      if (r) { menuTekst(); return; } // een testronde wisselt niet stilletjes van besturing
      b = 'duimen';
    }
    else zonderKantel = '';
  } else { kantel.stop(); zonderKantel = ''; }
  besturing = duimen.soort = b; ronde = r; nul = null; uitlegAf = false; duimen.gebruikt = { links: false, rechts: false };
  void blijfWakker(); $('menu').hidden = true; draai.zet(true);
  startPoging();
}

function startPoging() {
  zetNeer(t, start.pos, start.yaw); tijd = rest = 0; teller.opnieuw(); beeld.zetLichtjes(teller.aan, true); tijden.leeg(); hervat = false;
  duimen.laatLos(); hud.leeg(); $('klaar').hidden = $('pauze').hidden = true; hud.toon(besturing, !uitlegAf);
  bewaarVorige(); naarFase('aanloop'); stilTijd = 0;
}

/** Voor de start: hang stil tot het toestel rustig en liggend wordt vastgehouden. Die houding is de nulstand. */
function aanloop(dt: number) {
  zweef(t, acties, dt);
  let klaar = faseTijd > (hervat ? tuning.ritme.stil : tuning.ritme.aanloop);
  if (besturing === 'duimen' && grof && !uitlegAf && !hervat) { // eerst de telefoon draaien, dan pas vliegen
    klaar = faseTijd > 0.3 && (duimen.raakt || toetsen.bezig);
    hud.aanloop(`${zonderKantel ? 'Kantelen lukt niet. ' : ''}${draai.rot ? 'Draai je telefoon en zet je duimen neer' : 'Zet je duimen neer'}`, 0, klaar ? 1 : 0);
  } else if (besturing === 'kantelen' && kantel.u && !nul) {
    const u = kantel.u, ligt = standUitZwaartekracht(u); draai.legUit(true);
    const goed = ligt === draai.stand || ligt === null, h = uitslag(u, draai.stand, { neiging: 0, rechts: 0, schaal: 1 });
    if (!goed || Math.hypot(...u.map((x, i) => x - rustPunt[i])) > 0.07) { rustPunt = u; stilTijd = 0; } else stilTijd += dt;
    klaar = stilTijd > tuning.ritme.stil && faseTijd > tuning.ritme.aanloop;
    hud.aanloop(ligt === 0 || ligt === 180 ? 'Draai je telefoon op zijn kant' : 'Houd hem vast als een stuur', goed ? h.helling : 90, goed ? Math.min(1, stilTijd / tuning.ritme.stil) : 0);
    if (klaar) nul = maakNulstand(u, draai.stand);
  }
  if (!klaar) return;
  hud.aanloop(null); naarFase('vliegt');
  if (!uitlegAf) { hud.meld('Volg de lichtjes', 2.5); }
}

function bewaarVorige() { vorige.pos.copy(t.pos); vorige.yaw = t.yaw; vorige.rol = t.rol; vorige.klim = t.klim; }

function vlieg(dt: number) {
  rest += dt; let n = 0;
  while (rest >= DT && n++ < tuning.ritme.maxStappen) {
    rest -= DT; tijd += DT; bewaarVorige();
    if (stap(t, acties, omgeving, DT)) return crash();
    if (teller.kijk(t.pos) >= 0) { geluid.bel(teller.gepakt - 1); beeld.zetLichtjes(teller.aan, true); }
    if (ronde && tijd >= tuning.proef.doel) return eindPoging();
  }
  if (n > tuning.ritme.maxStappen) rest = 0;
  if (!ronde) {
    if (tijd >= tuning.proef.doel && tijd - dt < tuning.proef.doel) hud.meld('20 seconden gehaald');
    if (!teller.aan.at(-1)) { onthoud(); hud.meld(`Route 1 rond, ${lampjes(teller.gepakt)}`, 4); teller.opnieuw(); beeld.zetLichtjes(teller.aan, true); }
  }
  if (!uitlegAf) { hud.duimGebruikt(duimen.gebruikt.links, duimen.gebruikt.rechts); if (faseTijd > 7) { uitlegAf = true; hud.duimGebruikt(true, true); } }
}

const resultaat = () => `${nl(Math.floor(tijd * 10) / 10, 1)} seconden, ${lampjes(teller.gepakt)}`;
function onthoud() { const b = bewaard.beste; b.tijd = Math.max(b.tijd, tijd); b.lichtjes = Math.max(b.lichtjes, teller.gepakt); bewaar(bewaard); }

function crash() {
  uitlegAf = true; geluid.klap(); hud.meld(''); hud.cut(resultaat()); naarFase('cut');
  if (ronde) legVast(); else onthoud();
}
function legVast() { noteer(ronde!, { tijd: Math.round(tijd * 100) / 100, lichtjes: teller.gepakt, fps: Math.round(tijden.uitslag.fps) }); bewaard.rondes[ronde!.besturing] = ronde!; bewaar(bewaard); }
function naCut() { if (ronde && rondeStand(ronde).testerKlaar) toonKlaar(); else startPoging(); }
function eindPoging() { uitlegAf = true; legVast(); if (rondeStand(ronde!).testerKlaar) toonKlaar(); else { hud.cut(`${resultaat()}. Nog niet genoeg lichtjes.`); naarFase('cut'); } }

function toonKlaar() {
  const s = rondeStand(ronde!), laatste = ronde!.testers.at(-1)!, goed = laatste.some(gehaald), beste = laatste.find(gehaald) ?? laatste.reduce((a, b) => (b.lichtjes > a.lichtjes ? b : a)), P = tuning.proef;
  naarFase('klaar'); duimen.laatLos(); hud.leeg(); hud.toon(null);
  $('klaarkop').textContent = s.alles ? (s.oordeel === 'gehaald' ? 'De toets is gehaald' : 'De toets is niet gehaald') : `Tester ${ronde!.testers.length} ${goed ? 'heeft het gehaald' : 'is klaar'}`;
  $('klaartekst').textContent = s.alles ? `${s.geslaagd} van de ${P.testers} testers haalden het. Nodig waren er ${P.nodig}.`
    : goed ? `In poging ${laatste.length}, met ${lampjes(beste.lichtjes)}. Geef de telefoon door.` : `${laatste.some(zonderCrash) ? 'Wel 20 seconden gevlogen, maar te weinig lichtjes' : 'Drie keer gecrasht'}. Geef de telefoon door.`;
  $('volgende').hidden = s.alles; $('volgende').textContent = `Start tester ${s.tester}`; $('klaar').hidden = false;
}

function pauzeer() {
  if (fase !== 'vliegt' && fase !== 'aanloop') return;
  naarFase('pauze'); duimen.laatLos(); toetsen.laatLos(); hud.leeg();
  $('pauzetekst').textContent = besturing === 'kantelen' ? 'Houd je telefoon weer als een stuur en vlieg verder.' : 'Je hangt stil in de lucht.'; $('pauze').hidden = false;
}
function hervatten() { geluid.start(); void blijfWakker(); $('pauze').hidden = true; nul = null; stilTijd = 0; hervat = true; draai.legUit(); naarFase('aanloop'); }

function naarMenu() {
  if (fase === 'vliegt' && !ronde) onthoud();
  naarFase('menu'); duimen.laatLos(); toetsen.laatLos(); hud.leeg(); hud.toon(null); $('klaar').hidden = $('pauze').hidden = true;
  kantel.stop(); void wakker?.release().catch(() => {}); wakker = null; ronde = null;
  beeld.zetLichtjes(teller.aan, false); draai.zet(false); $('menu').hidden = false; menuTekst();
}
function menuTekst() {
  const b = bewaard.beste; $('beste').textContent = b.tijd ? `Je langste vlucht: ${nl(b.tijd, 1)} s` : '';
  $('tip').textContent = zonderKantel || (Kantel.mogelijk ? 'Zet je telefoon op staandvergrendeling. Dan klapt het beeld niet om als je kantelt.' : 'Pijltjes om te sturen, W voor gas, S om te remmen. Kantelen werkt op een telefoon of tablet.');
}

// ---- de camera achter het menu volgt de route
const raak = new Vector3(), verder = new Vector3();
function demo(dt: number) {
  demoWeg = rustig ? routeLengte * 0.735 : (demoWeg + dt * 8) % (routeLengte * 0.98);
  const u = demoWeg / routeLengte; route.getPointAt(u, oog.pos); route.getTangentAt(u, raak); route.getPointAt(Math.min(1, u + 14 / routeLengte), verder).sub(oog.pos);
  const wil = Math.atan2(-verder.x, -verder.z), d = Math.atan2(Math.sin(wil - oog.yaw), Math.cos(wil - oog.yaw)), k = dt > 0 && !rustig ? 1 - Math.exp(-2.5 * dt) : 1;
  oog.yaw += d * k; oog.rol += ((rustig ? 0 : Math.max(-0.35, Math.min(0.35, -d * 0.7))) - oog.rol) * k; oog.klim += (Math.max(-1, Math.min(1, raak.y * 1.6)) - (innerHeight > innerWidth ? 0.95 : 0) - oog.klim) * k; // staand kijkt hij omlaag, zodat de stad boven het menu uitkomt
  oog.vaart = 0; oog.schok = 0;
}

function lus(nu: number) {
  requestAnimationFrame(lus);
  const dt = Math.min(0.1, Math.max(0, (nu - vorigNu) / 1000)); vorigNu = nu;
  if (document.hidden || stil) return;
  klok += dt; faseTijd += dt;
  if (fase === 'menu') demo(dt);
  else {
    leesInvoer();
    if (fase === 'aanloop') { aanloop(dt); bewaarVorige(); } else if (fase === 'vliegt') { tijden.voeg(dt); vlieg(dt); } else if (fase === 'cut' && faseTijd > tuning.ritme.klap) { hud.cut(null); naCut(); }
    const a = fase === 'vliegt' ? rest / DT : 1; // teken tussen de laatste twee stappen in, dan blijft het beeld vloeiend
    oog.pos.lerpVectors(vorige.pos, t.pos, a); oog.yaw = vorige.yaw + (t.yaw - vorige.yaw) * a; oog.rol = vorige.rol + (t.rol - vorige.rol) * a; oog.klim = vorige.klim + (t.klim - vorige.klim) * a;
    oog.vaart = t.vel.length(); oog.schok = fase === 'cut' ? Math.max(0, 1 - faseTijd * 3) : 0;
    if (fase !== 'klaar') hud.stand(tijd, teller.gepakt, fase === 'vliegt' ? t.dichtst : 99, t.kant, t.bocht, bewaard.comfort.rustigeRand);
  }
  geluid.volg(fase === 'vliegt' || fase === 'aanloop', oog.vaart, t.bocht, Math.max(0, (1.2 - t.dichtst) / 1.2));
  if (kantel.u) sensorOud += (performance.now() - kantel.tijdstip - sensorOud) * 0.05;
  beeld.teken(oog, klok, dt, bewaard.comfort);
  if (klok > 1 && kwaliteit.meet(dt)) maat();
  meter(dt);
}

function meter(dt: number) {
  const m = $('meter'); if ((m.hidden = !bewaard.meetpaneel || fase === 'menu')) return;
  if ((meterTijd += dt) < 0.4) return; meterTijd = 0;
  const f = tijden.uitslag, c = beeld.cijfers;
  m.textContent = [`beeld   ${nl(f.fps)} per s, traagste 1%: ${nl(f.traagste)}`, `scherpte ${nl(c.px, 2)}, ${nl(c.driehoeken)} driehoeken, ${c.oproepen} opdrachten`,
    besturing === 'kantelen' ? `sensor  ${nl(kantel.hz)} per s, ${nl(sensorOud)} ms oud bij tekenen` : 'sensor  uit', `invoer  bocht ${nl(acties.bocht, 2)}, hoogte ${nl(acties.hoogte, 2)}`].join('\n');
}

async function laad() {
  draai.legUit();
  try {
    if (typeof DecompressionStream === 'undefined') throw new Error('oud');
    const g = await laadStad(deel => { $<HTMLProgressElement>('laadbalk').value = deel; });
    omgeving = maakOmgeving(g.stad.bots); teller = new Teller(hangLichtjes(omgeving));
    beeld = new Beeld($<HTMLCanvasElement>('doek'), g, teller.lichtjes); beeld.zetLichtjes(teller.aan, false);
    maat(); demoWeg = routeLengte * 0.55; demo(0); requestAnimationFrame(nu => { vorigNu = nu; lus(nu); });
    $('laad').hidden = true; $('start').hidden = false; menuTekst();
  } catch (e) {
    console.error(e); $('laadbalk').hidden = true;
    $('laadtekst').textContent = (e as Error).message === 'oud' ? 'Deze browser is te oud voor het spel. Werk je toestel bij naar iOS 16.4 of nieuwer.' : 'Gouda laden is niet gelukt. Controleer je verbinding en open de pagina opnieuw.';
  }
}

// ---- knoppen
if (!Kantel.mogelijk) { $('kantelen').hidden = true; $('duimen').textContent = grof ? 'Vliegen met duimen' : 'Vliegen'; $('duimen').classList.remove('stil'); if (!grof) $('intro').textContent = 'Vlieg een drone door Gouda.'; }
$('kantelen').onclick = () => void begin('kantelen', null);
$('duimen').onclick = () => void begin('duimen', null);
$('stop').onclick = $('pauzestop').onclick = $('klaarstop').onclick = naarMenu;
$('nul').onclick = zetNul; $('verder').onclick = hervatten;
$('volgende').onclick = () => { nul = null; uitlegAf = false; duimen.gebruikt = { links: false, rechts: false }; geluid.start(); startPoging(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) pauzeer(); });
koppelPanelen(bewaard, (b, r) => void begin(b, r));
void laad();

if (import.meta.env.DEV || import.meta.env.MODE === 'proef') Object.assign(globalThis, { rakelings: { t, acties, kantel, draai, get fase() { return fase; }, get tijd() { return tijd; }, get lichtjes() { return teller.lichtjes; }, get gepakt() { return teller.gepakt; }, get cijfers() { return beeld.cijfers; }, get beeld() { return beeld; }, set stil(v: boolean) { stil = v; } } });
