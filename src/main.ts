import { Vector3 } from 'three';
import { Beeld, type Oog } from './beeld/beeld';
import { Beeldtijden, Kwaliteit } from './beeld/kwaliteit';
import { affiche, klei } from './beeld/sfeer';
import { Geluid } from './geluid';
import type { Moment } from './muziek';
import { nieuweActies } from './invoer/acties';
import { Duimen, type Besturing } from './invoer/duimen';
import { maakNulstand, naarActies, standUitZwaartekracht, uitslag, type Nulstand } from './invoer/hoeken';
import { Kantel } from './invoer/kantel';
import { Toetsen } from './invoer/toetsen';
import { Bord, type Gemeld } from './online/bord';
import type { Kamer, Plan } from './online/kamer';
import { nu as wandklok } from './online/klok';
import { baanStand, bewaar, bewaarPlakboek, lees, leesPlakboek } from './opslag';
import { BANEN, baanVan, type Baan, type BaanId } from './route';
import { Bordscherm } from './scherm/bord';
import { Draai } from './scherm/draai';
import { $, hud, lampjes, nl, portret } from './scherm/hud';
import { Kaart } from './scherm/kaart';
import { Kamerscherm } from './scherm/kamer';
import { koppelSchuif, menuAvond, Menubeeld } from './scherm/menu';
import { koppelNaam, vraagNaam } from './scherm/naam';
import { koppelPanelen } from './scherm/panelen';
import { Routes } from './scherm/routes';
import { maakOmgeving } from './sim/botsing';
import { nieuweToestand, stap, zetNeer, zweef, type Omgeving } from './sim/vlucht';
import { plak, sleutel, vliegNa } from './spel/album';
import { rondeLijn, vluchtLijn, wijs, type Gids } from './spel/gids';
import { hangLichtjes, Teller } from './spel/lichtjes';
import { Opname, type Houding } from './spel/opname';
import { gehaald, noteer, stand as rondeStand, zonderCrash, type Ronde } from './spel/proef';
import { css } from './spel/kleuren';
import { geschikt, Race, rondeOpname, type Tegenstander } from './spel/race';
import { Samenrace, startplek } from './spel/samen';
import { hoogtepunten, punten } from './spel/kaart';
import { knopTip, merken, type Merk, type Opdracht } from './spel/opdrachten';
import { filmDuur, kort, onderwerp, Wenker, type Wenk } from './spel/wenken';
import { Regie } from './spel/regie';
import { Take, type Gebeurtenis, type Reden } from './spel/take';
import { VERLOOP, type Voorval } from './spel/verloop';
import { deelWeg, toonDeel } from './scherm/deel';
import { vind } from './spel/panden';
import { MAKER, MAKERS, VONDSTEN, type Vondst } from './spel/vondsten';
import { Fotorol, GEHAALD, kiek, type Uitsnede } from './scherm/fotorol';
import { naam, toonKeur, toonRace, toonSamen, toonTake } from './scherm/uitslag';
import { VERDER } from './scherm/lijn';
import { Albumscherm, hoeveel, klein, waaier } from './scherm/album';
import { voorfilm } from './scherm/voorfilm';
import type { Groep } from './stad/aankleding';
import { PLAATS } from './plaats';
import { laadStad } from './stad/laden';
import { Straatnaam } from './stad/straten';
import { boomMaat } from './stad/tuin';
import { EN, heet, rang, zeg } from './taal';
import { tuning } from './tuning';

type Fase = 'menu' | 'routes' | 'slot' | 'aanloop' | 'vliegt' | 'cut' | 'terug' | 'leeg' | 'uitslag' | 'pauze' | 'klaar' | 'kamer' | 'bord' | 'album' | 'start' | 'voorspel';
type Soort = 'take' | 'race' | 'proef' | 'samen'; // samen: een race met vrienden, over de route zelf

const bewaard = lees(), rustig = matchMedia('(prefers-reduced-motion: reduce)').matches, grof = navigator.maxTouchPoints > 0;
const kantel = new Kantel(), geluid = new Geluid(), acties = nieuweActies(tuning.duim.vlot), t = nieuweToestand(), tijden = new Beeldtijden(), straten = new Straatnaam();
const kwaliteit = new Kwaliteit(devicePixelRatio || 1), DT = 1 / tuning.ritme.hz;
const oog: Oog = { pos: new Vector3(), yaw: 0, rol: 0, klim: 0, vaart: 0, schok: 0 }, vorige = { pos: new Vector3(), yaw: 0, rol: 0, klim: 0 };

let stil = false, bot: ((a: typeof acties) => void) | null = null; // voor schermbeelden en proefvluchten zonder handen
let beeld: Beeld, omgeving: Omgeving, teller: Teller, mensen: Groep[] = [], bomen: Float32Array = new Float32Array();
let soort: Soort = 'take', take: Take | null = null, race: Race | null = null, laatste: Opname | null = null, rivaal: Tegenstander | null = null, besteRace = Infinity;
let routes: Routes, borden: (Merk & { soort: Opdracht['soort']; nummer: number })[] = [];
/** De opdrachten in beeld: wat er nu aan de beurt is, de shotlijst voor de start en de foto's van wat je haalde. `wensen` zijn foto's die straks, direct na het tekenen, gemaakt worden. */
let wenker: Wenker | null = null, wenk: Wenk | null = null, lijstAf = true, wensen: { nummer: number; tijd: number; kop: string; sub: string; toon: string | null; klaar: boolean }[] = []; const rol = new Fotorol();
const scores = new Bord(bewaard, () => bewaar(bewaard)); const album = leesPlakboek(); let albumscherm: Albumscherm, nieuweFilms: string[] = [], nazoek: { b: Baan; o: Opname; werk: ReturnType<typeof vliegNa> } | null = null; // het album, en de films uit deze take die nog een foto voor het startscherm krijgen
let bordscherm: Bordscherm, kamerscherm: Kamerscherm, samen: Samenrace | null = null, samenMet: Besturing = 'duimen', geteld = 0, lijstKlok = 0; // het scorebord en de race met vrienden
const kamer = (): Kamer | null => kamerscherm?.kamer ?? null;
let menubeeld: Menubeeld, kaart: Kaart | null = null, metKaart = true, wit = 0; // wit: een korte flits die twee beelden aan elkaar last
let stukken: { van: number; tot: number; eigen: boolean; om: Vector3 | null }[] | null = null, stukNu = 0, stukNieuw = false, stukVan = -1, teMaken: { nummer: number; tijd: number }[] = []; // op de uitslag: het stukje film bij een foto, en de foto's die nog gemaakt worden
let regie: { r: Regie; o: Opname; tijd: number; avond: (s: number) => number } | null = null, terugVan = 0, versneld = 1;
let fase: Fase = 'menu', besturing: Besturing = 'duimen', ronde: Ronde | null = null, nul: Nulstand | null = null;
let tijd = 0, rest = 0, faseTijd = 0, stilTijd = 0, rustPunt: readonly number[] = [0, 0, 0], klok = 0, vorigNu = 0, uitlegAf = false, hervat = false, zonderKantel = '', meterTijd = 0, sensorOud = 0;

let baan: Baan = BANEN[0], rondeGids: Gids, gids: Gids | null = null, topRonden = 0, kwijt = 0, wijst = false; // het lichtspoor en de pijl aan de rand
/** Elke route heeft zijn eigen slinger lichtjes en zijn eigen lichtspoor; die berekenen we één keer. */
const hangt = new Map<BaanId, { teller: Teller; gids: Gids }>();
function slingerVan(b: Baan) { let h = hangt.get(b.id); if (!h) { const l = hangLichtjes(omgeving, b); h = { teller: new Teller(l), gids: rondeLijn(l, b) }; hangt.set(b.id, h); } return h; }
function zetBaan(b: Baan) { baan = b; const h = slingerVan(b); if (teller !== h.teller) beeld?.hangSlinger(h.teller.lichtjes); teller = h.teller; rondeGids = h.gids; }
const menuLicht = () => beeld.zetSfeer(bewaard.stijl, menuAvond(bewaard.stijl), affiche[bewaard.stijl]);
const flits = () => { if (!rustig) wit = 1; };
const geest: Houding = { pos: new Vector3(), yaw: 0, rol: 0, klim: 0 };

const actief = () => fase === 'vliegt' || fase === 'aanloop' || fase === 'start' || fase === 'cut' || fase === 'terug';
const draai = new Draai($('spel'), () => kantel.u, (omgeklapt, gedraaid) => {
  maat(); if (fase !== 'vliegt') return;
  if (gedraaid) { versneld = -0.35; bewaard.scherm.klapte = true; bewaar(bewaard); } // het toestel draaide het beeld om: het spel draait terug, wacht even en komt rustig weer op gang
  if (omgeklapt) pauzeer();
});
const duimen = new Duimen({ vlak: $('spel'), stippen: [$('stipL'), $('stipR')], lokaal: e => draai.lokaal(e), actief, tweeTik: () => zetNul() });
const toetsen = new Toetsen(actief, () => naarMenu());

function maat() { const t = kwaliteit.trap; beeld?.maat(draai.breed, draai.hoog, t.px, t.mooi, t.rijk); }
/** Wat de muziek ervan merkt. */
const MOMENT: Record<Fase, Moment> = { menu: 'rust', routes: 'rust', kamer: 'rust', bord: 'rust', album: 'rust', uitslag: 'rust', klaar: 'rust', slot: 'straks', aanloop: 'straks', start: 'straks', voorspel: 'straks', vliegt: 'vlucht', cut: 'klap', terug: 'terug', leeg: 'leeg', pauze: 'pauze' };
const klank = () => { geluid.aan = bewaard.geluid; geluid.muziek.aan = bewaard.geluid && bewaard.muziek; };
const metMenuknop: Fase[] = ['uitslag', 'routes', 'kamer', 'bord', 'album']; // hier staat rechtsboven altijd de weg terug naar het menu
function naarFase(f: Fase) { if (f === 'vliegt' && !tijd) geluid.muziek.thema(); fase = f; faseTijd = 0; $('spel').classList.toggle('vliegt', actief()); $('naarmenu').hidden = !metMenuknop.includes(f); }

// ---- invoer: één lijstje acties, wie het ook vult
function leesInvoer() {
  const d = duimen.stand, k = toetsen.stand;
  Object.assign(acties, { ...d, rol: null, vlot: tuning.duim.vlot });
  if (besturing === 'kantelen' && kantel.u) {
    const h = uitslag(kantel.u, draai.stand, nul ?? maakNulstand(kantel.u, draai.stand));
    Object.assign(acties, naarActies(h, bewaard.gevoeligheid, bewaard.omgekeerd), { vlot: tuning.kantel.vlot });
  }
  if (toetsen.bezig) Object.assign(acties, k, { rol: null, vlot: tuning.toets.vlot });
  bot?.(acties);
}
function zetNul() {
  if (besturing !== 'kantelen' || !kantel.u || fase !== 'vliegt') return;
  nul = maakNulstand(kantel.u, draai.stand); hud.meld(zeg('Nulstand gezet', 'Recentred'), 1.2);
}

// ---- verloop
let wakker: WakeLockSentinel | null = null;
async function blijfWakker() { try { wakker = (await navigator.wakeLock?.request('screen')) ?? null; } catch { wakker = null; } } // bij kantelen raakt niemand het scherm aan

/** Geluid, sensor en scherm aan. Dat mag alleen vanuit een tik. Geeft terug waarmee je stuurt: duimen als kantelen niet kan. */
async function klaarzetten(b: Besturing): Promise<Besturing> {
  klank(); geluid.start(); zonderKantel = '';
  if (b === 'kantelen') { const toegang = await kantel.vraag(); if (toegang !== 'ja') { zonderKantel = toegang === 'geweigerd' ? zeg('Kantelen is niet toegestaan. Sluit deze pagina, open hem opnieuw en kies Sta toe.', 'Tilting isn\'t allowed. Close this page, open it again and choose Allow.') : zeg('Dit toestel geeft geen beweging door aan de browser.', 'This device doesn\'t share its motion with the browser.'); b = 'duimen'; } } else kantel.stop();
  void blijfWakker(); return b;
}
async function begin(b: Besturing, s: Soort, r: Ronde | null = null) {
  const kan = await klaarzetten(b); if (r && kan !== b) { menuTekst(); return; } // een testronde wisselt niet stilletjes van besturing
  vertrek(kan, s, r);
}
function vertrek(b: Besturing, s: Soort, r: Ronde | null = null) {
  besturing = duimen.soort = b; soort = s; ronde = r; nul = null; uitlegAf = false; if (!r) { bewaard.besturing = b; bewaar(bewaard); } duimen.gebruikt = { links: false, rechts: false };
  $('menu').hidden = true; routes.dicht(); kamerscherm.dicht(); bordscherm.dicht(); albumscherm.dicht(); menubeeld.weg(); flits(); draai.zet(true);
  startPoging(); if (s !== 'samen' && beeld.voorspel) naarFase('voorspel');
}
/** Het filmpje voor de eerste vlucht. Is het nog niet binnen, dan wachten we even; duurt dat te lang, dan vlieg je gewoon. */
let speelt = false;
function voorspel(dt: number): boolean {
  const v = beeld.voorspel; if (!speelt) { if (!v || faseTijd > 15) { naarFase('aanloop'); return false; } if (!v.gereed) { hud.aanloop(zeg('De klok wordt teruggezet', 'Turning back the clock')); return false; } hud.aanloop(null); speelt = true; $('spel').classList.add('film'); v.begin(t.pos, t.yaw); flits(); }
  const k = v?.stap(dt); if (!k) { speelt = false; $('spel').classList.remove('film'); naarFase('aanloop'); return false; }
  geluid.tijdreis(v!.tijd); beeld.film(k.pos, k.naar, k.hoek, bewaard.comfort.horizonVast ? 0 : k.rol, klok); return true;
}

function startPoging() {
  zetNeer(t, baan.start.pos, baan.start.yaw); tijd = rest = 0; teller.opnieuw(); tijden.leeg(); hervat = false; versneld = 1; regie = null; kaart?.toon(false); kaart = null; beeld.schuif = 0;
  take = soort === 'take' ? new Take(omgeving, bomen, baan.opdrachten, baan.accu) : null; voorblad(); rol.leeg(); wensen = []; teMaken = []; const S = baanStand(bewaard, baan.id);
  if (soort === 'race') {
    race = new Race(laatste!, omgeving); besteRace = S.race?.lijn === lijnNummer(laatste!) ? S.race.tijd : Infinity; rivaal = race.rivaal(besteRace);
    laatste!.op(0, geest); zetNeer(t, geest.pos, geest.yaw); beeld.zetPoorten(race.poorten, 0);
  } else if (soort === 'samen') {
    race = new Race(rondeOpname(rondeGids, baan), omgeving, []); besteRace = S.ronde ?? Infinity; rivaal = null; const wie = kamer()!.plan!.wie;
    zetNeer(t, startplek(wie.findIndex(w => w.id === samen!.ik.id), wie.length, baan.start, omgeving), baan.start.yaw); beeld.zetPoorten(race.poorten, 0);
  } else { race = null; beeld.zetPoorten(null); }
  if (soort !== 'samen') samen = null; geteld = 0; if (take || samen) void scores.vertrek();
  for (const i of [0, 1, 2]) beeld.zetDrone(i, null); for (let i = 0; i < 8; i++) beeld.zetAnder(i, null);
  if (take) VERLOOP?.begin(); else VERLOOP?.rust(); beeld.zetSfeer(bewaard.stijl, avondNu()); beeld.zetLichtjes(teller.aan, metLichtjes());
  gids = !metLichtjes() && !(race && bewaard.slinger) ? null : race && !samen ? vluchtLijn(laatste!) : rondeGids; straten.opnieuw(); gids?.opnieuw(); if (take) (gids ?? rondeGids).opnieuw(); wenker = take ? new Wenker(baan.opdrachten, gids ?? rondeGids) : null; wenk = null; verseBorden(); topRonden = kwijt = 0; wijst = false; beeld.zetSpoor(gids);
  duimen.laatLos(); hud.leeg(); $('klaar').hidden = $('pauze').hidden = $('uitslag').hidden = $('slot').hidden = true; hud.toon(besturing, !uitlegAf); hud.flow(take ? 1 : null); klokStand(); lijstAf = !take; toonLijst();
  bewaarVorige(); naarFase('aanloop'); stilTijd = 0;
}
/** De shotlijst: je drie opdrachten, tot je een paar tellen vliegt. */
function toonLijst() { if (!lijstAf) { const S = baanStand(bewaard, baan.id); hud.lijst(baan.opdrachten.map((o, i) => ({ soort: o.soort, tekst: o.tekst, gehaald: S.gehaald[i] }))); } }
/** De plekken van de opdrachten die nog open staan. */
/** De knop die nu even mag kloppen: die van een open opdracht, of het gas voor wie het nog nooit gebruikte. */
function tip(): 'gas' | 'rem' | null { const k = take ? knopTip(take.opdrachten, take.s.opdrachten, t) : null; if (k) return acties[k] > 0.3 || (k === 'gas' && acties.rem > 0.3) ? null : k; return !duimen.gebruikt.rechts && faseTijd > 4 && faseTijd < 9 ? 'gas' : null; }
function verseBorden() { const gefilmd = (n: string) => take!.s.kaders[n] >= 1; if (take) wenker?.vers(take.s.opdrachten, gefilmd); borden = take ? take.opdrachten.flatMap((o, i) => merken(o, take!.s.opdrachten[i], gefilmd).map(m => ({ ...m, soort: o.soort, nummer: i }))).filter(m => m.open).reverse().filter((m, i, rij) => rij.findIndex(x => x.naam === m.naam) === i) : []; }
const metLichtjes = () => soort === 'proef' || (soort === 'take' && bewaard.slinger);
const avondNu = () => (take ? 0.08 + 0.92 * (VERLOOP ? VERLOOP.licht(take.tijd) : take.avond) : race ? 0.45 : 0.36);
const lijnNummer = (o: Opname) => Math.round(o.duur * 1000 + o.lengte);

/** Voor de start: hang stil tot het toestel rustig en liggend wordt vastgehouden. Die houding is de nulstand. */
function aanloop(dt: number) {
  zweef(t, acties, dt);
  let klaar = faseTijd > (hervat ? tuning.ritme.stil : tuning.ritme.aanloop);
  if (besturing === 'duimen' && grof && !uitlegAf && !hervat) { // eerst de telefoon draaien, dan pas vliegen
    klaar = faseTijd > 0.3 && (duimen.raakt || toetsen.bezig);
    hud.aanloop(`${zonderKantel ? zeg('Kantelen lukt niet. ', 'Tilting doesn\'t work. ') : ''}${draai.rot ? zeg('Draai je telefoon en zet je duimen neer', 'Turn your phone and put your thumbs down') : zeg('Zet je duimen neer', 'Put your thumbs down')}`, 0, klaar ? 1 : 0);
  } else if (besturing === 'kantelen' && kantel.u && !nul) {
    const u = kantel.u, ligt = standUitZwaartekracht(u); draai.legUit(true);
    const goed = ligt === draai.stand || ligt === null, h = uitslag(u, draai.stand, { neiging: 0, rechts: 0, schaal: 1 });
    if (!goed || Math.hypot(...u.map((x, i) => x - rustPunt[i])) > 0.07) { rustPunt = u; stilTijd = 0; } else stilTijd += dt;
    klaar = stilTijd > tuning.ritme.stil && faseTijd > tuning.ritme.aanloop;
    hud.aanloop(ligt === 0 || ligt === 180 ? zeg('Draai je telefoon op zijn kant', 'Turn your phone on its side') : zeg('Houd hem vast als een stuur', 'Hold it like a steering wheel'), goed ? h.helling : 90, goed ? Math.min(1, stilTijd / tuning.ritme.stil) : 0);
    if (stilTijd > 0.35 && draai.vast !== null) { const S = bewaard.scherm; if (S.vast !== draai.vast) { S.vast = draai.vast; bewaar(bewaard); } if (!S.vast && !hervat && S.tips < 3 && (S.tips === 0 || S.klapte)) return vraagSlot(); }
    if (klaar) nul = maakNulstand(u, draai.stand);
  }
  if (!klaar) return;
  if (faseTijd < 30 && !beeld.gereed(baan.id)) return hud.aanloop(zeg('De deuren gaan open', 'The doors are opening')); // de zaal komt nog binnen
  hud.aanloop(null); if (samen) { kamer()?.gereed(); naarFase('start'); return; }
  naarFase('vliegt');
  if (take && baan.gas && !VERLOOP) hud.meld(zeg('Geef gas, dan haal je de ronde op één accu', 'Hit the gas and one battery lasts the whole lap'), 3.4); else if (race) hud.meld(`${zeg('Versla', 'Beat')} ${naam(rivaal!.naam)}`, 2.5); else if (take && bewaard.takes > 1) hud.meld(`Take ${bewaard.takes + 1}`, 1.4); else if (!uitlegAf) hud.meld(gids ? (take ? zeg('Volg het lichtspoor en scheer langs de gevels', 'Follow the lights and skim the walls') : zeg('Volg het lichtspoor', 'Follow the lights')) : zeg('Scheer langs de gevels', 'Skim the walls'), 3);
}

/** Je hangt klaar op je plek. Is iedereen zover, dan tellen alle toestellen op hetzelfde moment af. */
function aftellen(dt: number) {
  zweef(t, acties, dt); const P = kamer()?.plan; if (!P) return naarKamer();
  if (P.op === null) { const w = kamer()!.nogNiet.filter(x => x.id !== samen!.ik.id); hud.aftel('', w.length ? `${zeg('Wachten op', 'Waiting for')} ${w.length > 2 ? `${w.length} ${zeg('anderen', 'others')}` : w.map(x => x.naam).join(zeg(' en ', ' and '))}` : zeg('Bijna', 'Almost')); return; }
  const over = (P.op - wandklok()) / 1000, n = Math.ceil(over); if (over <= 0) { hud.aftel(null); geluid.carillon(); naarFase('vliegt'); rest = 0; hud.meld(zeg('Vlieg!', 'Fly!'), 1); return; }
  hud.aftel(n <= 3 ? String(n) : '', n <= 3 ? '' : zeg('Daar gaan we', 'Here we go')); if (n <= 3 && n !== geteld) { geteld = n; geluid.piep(1); }
}
const raceNu = () => { const op = kamer()?.plan?.op; return op == null ? -1 : (wandklok() - op) / 1000; };
const bordjes: { tekst: string; kleur: string; x: number; y: number; helder: number; ver: number }[] = [];
/** De anderen: hun drone en hun naam. Botsen kan niet, je vliegt dwars door elkaar heen. */
function tekenAnderen(dt: number) {
  const nu = raceNu(), P = kamer()?.plan; bordjes.length = 0; if (!samen || !P) return;
  P.wie.forEach((w, i) => {
    const a = samen!.anderen.get(w.id); if (!a) return; let h = nu > 0 ? a.op(nu, dt, geest) : null; if (!h && nu < 3 && kamer()!.aanwezig(w.id)) { geest.pos.copy(startplek(i, P.wie.length, baan.start, omgeving)); geest.yaw = baan.start.yaw; geest.rol = geest.klim = 0; h = geest; }
    if (h && nu > 3 && nu - a.spoor.duur > (a.eind !== null || a.uit ? 1.5 : 6)) h = null; const ver = h ? h.pos.distanceTo(oog.pos) : 0; beeld.zetAnder(w.kleur, h && ver > 1.1 ? h : null, 2.2); if (!h || ver < 1.6 || ver > 110) return;
    scherm.copy(h.pos).setY(h.pos.y + 0.55 + ver * 0.012).project(beeld.cam); if (scherm.z > 1 || Math.abs(scherm.x) > 0.86 || Math.abs(scherm.y) > 0.86 || (scherm.y > 0.52 && Math.abs(scherm.x) < 0.34)) return; bordjes.push({ tekst: w.naam, kleur: css(w.kleur), x: scherm.x / 2 + 0.5, y: 0.5 - scherm.y / 2, helder: Math.max(0.55, 1.15 - ver / 160), ver });
  });
  let n = 0; bordjes.sort((a, b) => a.ver - b.ver); bordjes.forEach((b, i) => { if (n < 4 && !bordjes.slice(0, i).some(a => a.ver >= 0 && Math.abs(a.x - b.x) < 0.17 && Math.abs(a.y - b.y) < 0.085)) hud.naam(n++, b); else b.ver = -1; }); // de dichtstbijzijnde eerst, en nooit over elkaar heen
  for (; n < 7; n++) hud.naam(n, null);
}

/** Het scherm draait nog mee. Eén keer vragen we om de vergrendeling, en later alleen nog als het beeld echt omklapte. */
function vraagSlot() {
  const S = bewaard.scherm, appel = /iPhone|iPad|Macintosh/.test(navigator.userAgent), tablet = Math.min(screen.width, screen.height) >= 700; naarFase('slot'); hud.leeg(); hud.toon(null); hud.flow(null); stilTijd = 0;
  $('slotwaarom').textContent = S.klapte ? zeg('In je vorige vlucht klapte het beeld om. Met het scherm op slot gebeurt dat niet meer.', 'The picture flipped during your last flight. With the screen locked, that won\'t happen again.') : zeg(`Je ${tablet ? 'tablet' : 'telefoon'} draait het beeld mee als je kantelt. In een scherpe bocht kan het dan omklappen.`, `Your ${tablet ? 'tablet' : 'phone'} rotates the picture when you tilt it. In a sharp turn it can flip over.`);
  $('slotstappen').replaceChildren(...(appel ? [zeg('Veeg vanuit de hoek rechtsboven omlaag.', 'Swipe down from the top right corner.'), `${zeg('Tik op het slotje met de pijl.', 'Tap the lock with the arrow.')}${tablet ? '' : zeg(' Het spel gaat dan vanzelf verder.', ' The game then carries on by itself.')}`] : [zeg('Open de snelle instellingen.', 'Open quick settings.'), zeg('Zet automatisch draaien uit.', 'Turn off auto-rotate.')]).map(x => { const li = document.createElement('li'); li.textContent = x; return li; }));
  $('slotverder').textContent = appel && !tablet ? zeg('Zonder slot vliegen', 'Fly without the lock') : zeg('Verder', 'Continue'); // een tablet kan ook liggend op slot, dat is niet te zien
  S.tips++; S.klapte = false; bewaar(bewaard); $('slot').hidden = false;
}
function slotKlaar(vast: boolean) { if (vast) { bewaard.scherm.vast = true; bewaar(bewaard); } $('slot').hidden = true; hud.toon(besturing, !uitlegAf); hud.flow(take ? 1 : null); toonLijst(); nul = null; stilTijd = 0; geluid.start(); draai.legUit(true); naarFase('aanloop'); }

// ---- de route: lichtspoor, volgende plek en de pijl voor wie verdwaalt
const verderop = new Vector3(), lampje = new Vector3();
/** Gaat er in het verhaal een doorgang dicht, dan komen de lijn en zijn lichtjes omhoog, zodat ze eroverheen wijzen. */
let gehesen = 0;
function hijsLijn() {
  const h = take && fase !== 'start' ? (VERLOOP?.hef ?? null) : null, d = h?.deel ?? 0; if (d === gehesen) return; const op = h ?? rondeGids.hef!, L = teller.lichtjes; rondeGids.hef = h; gehesen = d;
  for (let i = Math.ceil((op.van - tuning.lichtjes.eerste) / baan.tussen); i < L.length && tuning.lichtjes.eerste + i * baan.tussen < op.tot; i++) L[i].copy(rondeGids.op(tuning.lichtjes.eerste + i * baan.tussen, lampje));
  beeld.hangSlinger(L); beeld.zetLichtjes(teller.aan, metLichtjes());
}
function wijsWeg(dt: number) {
  const bezig = fase === 'vliegt' || fase === 'terug' || fase === 'aanloop' || fase === 'start'; hijsLijn(); beeld.zetSpoor(bezig ? gids : null); if (!gids || fase !== 'vliegt') { hud.wijzer(null); return; }
  gids.volg(t.pos);
  gids.op(gids.s + 14 + Math.min(20, gids.naast * 0.5), verderop).applyMatrix4(beeld.cam.matrixWorldInverse); const w = wijs(verderop, gids.naast, wijst); kwijt = w ? kwijt + dt : 0; wijst = !!w && kwijt > 0.6; hud.wijzer(wijst ? w : null);
  if (gids.ronden > topRonden) { topRonden = gids.ronden; if (!race) rondeRond(); }
}
/** Wat je nu moet doen, rechtsboven. De shotlijst van voor de start maakt daar na een paar tellen plaats voor. */
function wenkStand(dt: number) {
  if (!take || !wenker || fase !== 'vliegt') { wenk = null; hud.wenk(null); return; } if (!gids) rondeGids.volg(t.pos);
  const st = take.s.opdrachten, w = (wenk = wenker.stap(st, t, dt)); if (!lijstAf) { if (faseTijd < 2.6) return; lijstAf = true; hud.lijstWeg(rustig); }
  const D = VERLOOP?.doel(t.pos); if (D) return hud.wenk({ soort: 'precies', doe: D.doe, wat: D.wat, rechts: `${nl(Math.max(1, Math.round(D.ver / 5)) * 5)} m`, deel: 1, vlak: D.ver < 35 });
  const tel = baan.opdrachten[w.nummer]?.doel.wat; // hoeveel van de drie je al hebt, laat het rondje al zien
  hud.wenk({ soort: baan.opdrachten[w.nummer]?.soort ?? null, doe: w.doe, wat: w.wat, rechts: w.ver !== null && w.ver >= 8 && (!w.stand || tel === 'iconen' || tel === 'stegen') ? `${nl(Math.max(1, Math.round(w.ver / 10)) * 10)} m` : w.stand, deel: st[w.nummer]?.deel ?? 1, vlak: w.ver !== null && w.ver < 35 });
}
/** Wat er op de foto hoort te staan, met wat lucht eromheen. Staat het er niet op, dan is het hele beeld de foto. */
function uitsnede(naam: string | null): Uitsnede | undefined {
  if (!naam) return; const l = vind(naam), d = scherm.copy(l.pos).distanceTo(oog.pos); scherm.project(beeld.cam); if (scherm.z > 1 || Math.abs(scherm.x) > 0.95 || Math.abs(scherm.y) > 0.95) return; return { x: scherm.x / 2 + 0.5, y: 0.5 - scherm.y / 2, h: Math.min(1, Math.max(0.5, l.straal / d)) };
}
function neemFotos() {
  const doek = $<HTMLCanvasElement>('doek'); for (const w of wensen) { const f = { nummer: w.nummer, tijd: w.tijd, doek: kiek(doek, uitsnede(w.toon)) }; if (fase === 'vliegt') rol.toon(f, w.kop, w.sub, w.klaar); else rol.fotos.push(f); }
  wensen = []; if (fase === 'uitslag') return keurVers(); geluid.sluiter(); if (!rustig) wit = Math.max(wit, 0.5);
}
/** Terug bij de piloot: de lichtjes gaan weer aan en je kunt meteen door. */
function rondeRond() {
  if (take && VERLOOP) return;
  hud.meld(zeg('Ronde klaar. Nog een, of zoek je eindshot', 'Lap complete. Go again, or find your final shot'), 2.4); teller.aan.fill(true);
  beeld.zetLichtjes(teller.aan, metLichtjes());
}

function bewaarVorige() { vorige.pos.copy(t.pos); vorige.yaw = t.yaw; vorige.rol = t.rol; vorige.klim = t.klim; }

/** Afstand over de grond tot de dichtstbijzijnde voorbijganger. */
/** Hoe ver de dichtstbijzijnde voorbijganger is. Fietsers en schippers rijden zelf onder je door en tellen daarvoor niet mee, maar het toestel tilt zich ook over hen heen (`raakt`). */
function mensBij() { let d = 1e9, raakt = false; if (beeld.bewoond) for (const { plek: m, stijl, telt, mens } of mensen) if (!stijl || stijl === bewaard.stijl) for (let i = 0, n = mens ? 0 : (telt ?? m.length) * 4; i < m.length; i += 4) { const a = (m[i] - t.pos.x) ** 2 + (m[i + 2] - t.pos.z) ** 2; if (i < n) d = Math.min(d, a); if (a < 1.44 && t.pos.y < m[i + 1] + 2.4) raakt = true; } return { mens: Math.sqrt(d), raakt }; }

function vlieg(dt: number) {
  if (samen) { const nu = raceNu(), achter = nu - race!.tijd - rest - dt; if (achter > 0.04) race!.tijd += achter; if (nu > 300) return stopSamen(); versneld = 1; } // de klok van de race loopt door, ook als dit toestel hapert of je even weg was
  versneld = Math.min(1, versneld + dt * 0.9); rest += dt * Math.max(0, versneld); let n = 0; const { mens, raakt } = mensBij();
  while (rest >= DT && n++ < tuning.ritme.maxStappen) {
    rest -= DT; tijd += DT; bewaarVorige();
    const klap = stap(t, acties, omgeving, DT);
    if (raakt && t.pos.y < 2.4) { t.vel.y = Math.max(t.vel.y, 3.2); if (take) take.s.flow = Math.max(1, take.s.flow - DT * 2); } // het toestel tilt zichzelf over mensen heen
    if (race) {
      if (klap) { race.botsing(t); bewaarVorige(); geluid.klap(); hud.meld(zeg(`Botsing, plus ${tuning.race.botsing} seconde`, `Crash, plus ${tuning.race.botsing} second`), 1.2); }
      const w = race.stap(t, DT); if (w) poortje(w); if (w === 'klaar') return eindRace(); continue;
    }
    if (klap) return crash();
    if (metLichtjes() && teller.kijk(t.pos) >= 0) { geluid.bel(teller.gepakt - 1); beeld.zetLichtjes(teller.aan, true); if (take) take.s.flow = Math.min(5, take.s.flow + 0.2); }
    if (take) { for (const g of take.stap(t, acties, DT, mens)) gebeurt(g); if (VERLOOP && verhaal()) return eindTake('thuis'); if (take.avond >= 1) return eindTake('accu'); }
    if (ronde && tijd >= tuning.proef.doel) return eindPoging();
  }
  if (n > tuning.ritme.maxStappen) rest = 0;
  if (samen) kamer()?.plek([race!.tijd, t.pos.x, t.pos.y, t.pos.z, t.yaw, t.rol, t.klim]);
  if (take) beeld.zetSfeer(bewaard.stijl, avondNu());
  if (!race && !ronde) speur(dt);
  if (!uitlegAf) { if (faseTijd > 7) uitlegAf = true; if (uitlegAf || duimen.gebruikt.links) hud.stuurt(); }
}

/** Vlieg je langs iets wat verstopt zit en kijk je er even naar, dan heb je het gevonden. Voor punten maakt het niet uit, en in een race leidt het niet af. Na een vondst telt de volgende pas na `leest` seconden: anders lees je er geen een. Wie er dan nog hangt, vind je de volgende vlucht. */
let ziet: Vondst | null = null, zietTijd = 0, leest = 0; const TE_ZIEN = [...VONDSTEN, ...MAKERS], vondstPlek = new Vector3();
function speur(dt: number) {
  if ((leest -= dt) > 0) return;
  const v = TE_ZIEN.find(v => {
    if (bewaard.vondsten.includes(v.id) || (v.stijl && v.stijl !== bewaard.stijl) || (v.beeld && !beeld.bewoond)) return false; const d = vondstPlek.set(...v.pos).distanceTo(t.pos); if (d > v.straal) return false;
    scherm.copy(vondstPlek).project(beeld.cam); if (scherm.z > 1 || Math.abs(scherm.x) > 0.8 || Math.abs(scherm.y) > 0.86) return false; return omgeving.kijk(t.pos, vondstPlek.sub(t.pos).divideScalar(d), d) > d - 2.5;
  }) ?? null;
  if (v !== ziet) { ziet = v; zietTijd = 0; if (v?.beeld) portret(v.beeld[bewaard.stijl]); /* vast ophalen */ } if (!v || (zietTijd += dt) < 0.3) return; ziet = null; leest = 3.2;
  bewaard.vondsten.push(v.id); bewaar(bewaard); geluid.vondst(); const maker = MAKERS.includes(v), rij = maker ? MAKERS : VONDSTEN, n = hoeveel(rij, bewaard.vondsten); hud.kaartje(v.kop, maker && n === rij.length ? `${v.tekst} ${MAKER.klaar}` : v.tekst, 6.5, v.beeld?.[bewaard.stijl]); hud.meld(maker ? zeg(`De maker: ${n} van ${rij.length}`, `The maker: ${n} of ${rij.length}`) : zeg(`Gevonden: ${n} van ${rij.length}`, `Found: ${n} of ${rij.length}`), 2.6);
}

function gebeurt(g: Gebeurtenis) {
  if (g.soort === 'opdracht') {
    verseBorden(); const o = baan.opdrachten[g.nummer], tijd = take!.tijd, vorig = wensen.find(w => w.nummer === g.nummer); if (!g.klaar && o.soort === 'iconen') return; // het pand zelf stond net al op de foto
    const w = { nummer: g.nummer, tijd, kop: g.klaar ? GEHAALD : g.tekst.split(', ')[0], sub: g.klaar ? `${kort(o)}, plus ${nl(tuning.take.opdracht)}` : g.tekst.split(', ')[1], toon: vorig?.toon ?? onderwerp(o), klaar: g.klaar }; if (vorig) Object.assign(vorig, w); else wensen.push(w); if (g.klaar) geluid.carillon();
  }
  else if (g.soort === 'kader') {
    verseBorden(); geluid.carillon(); baan.opdrachten.forEach((o, nummer) => { const d = o.doel; if (d.wat === 'iconen' && d.namen.includes(g.landmark.naam)) wensen.push({ nummer, tijd: take!.tijd, kop: heet(g.landmark.naam), sub: zeg(`${d.namen.filter(n => take!.s.kaders[n] >= 1).length} van ${d.namen.length} gefilmd`, `${d.namen.filter(n => take!.s.kaders[n] >= 1).length} of ${d.namen.length} filmed`), toon: g.landmark.naam, klaar: false }); });
    hud.kaartje(heet(g.landmark.naam), g.landmark.feit); if (!bewaard.kaartjes.includes(g.landmark.naam)) { bewaard.kaartjes.push(g.landmark.naam); bewaar(bewaard); } }
  else if (g.soort === 'doorgang') { geluid.zoefje(); hud.meld(`${heet(g.naam)}, plus ${nl(g.punten)}`, 1.3); }
  else if (g.soort === 'flow') geluid.trede(g.stap);
  else { geluid.piep(g.deel > 0.2 ? 1 : g.deel > 0.08 ? 2 : 3); if (g.deel < 0.2 && g.deel > 0.08) hud.meld(VERLOOP ? VERLOOP.tekst.bijna : zeg('De accu is bijna leeg. Zoek je eindshot', 'The battery is almost empty. Find your final shot'), 2.4); }
}
/** Een vlucht met een verhaal: laat gebeuren wat er nu hoort te gebeuren. Geeft waar als je door de poort bent. */
function verhaal(): boolean {
  const V = VERLOOP!, T = take!; if (V.duw(t)) { if (t.dichtst > 0.4) T.s.flow = Math.max(1, T.s.flow - DT * 3); }
  for (const v of V.stap((gids ?? rondeGids).s, T.tijd, T.avond)) voorval(v); const k = V.knap(t); if (k) { for (const g of T.extra(k.naam, k.punten)) gebeurt(g); const w = V.winst; if (w) { T.s.klok = Math.max(0, T.s.klok - w); hud.briefje(V.tekst.winst, 'winst', rustig); geluid.voorval('winst'); } } return V.door(vorige.pos, t.pos);
}
function voorval(v: Voorval) { geluid.voorval(v.naam, v.slagen); if (v.tel) hud.slag(v.tel, rustig, v.slagen); if (v.briefje) hud.briefje(v.briefje[0], v.briefje[1] ? 'goed' : 'laat', rustig); if (v.kop) { lijstAf = true; hud.lijstWeg(rustig); toonDeel(v.kop, v.meld); } else if (v.meld) hud.meld(v.meld, 2.8); if (v.kaart) hud.kaartje(...v.kaart, 6); }
function poortje(w: 'door' | 'mis' | 'klaar') {
  if (samen) {
    if (samen.poort(race!.bij, race!.eind) && w !== 'klaar') kamer()?.stand(samen.splits, null); beeld.zetPoorten(race!.poorten, race!.bij); if (w === 'mis') { geluid.mis(); hud.meld(zeg(`Poort gemist, plus ${tuning.race.straf} seconden`, `Gate missed, plus ${tuning.race.straf} seconds`), 1.4); return; }
    geluid.bel(race!.bij); const v = samen.verschil(); if (w === 'door' && samen.anderen.size) hud.meld(v ? `${v.sec >= 0 ? '+' : '−'}${nl(Math.abs(v.sec), 1)} s ${zeg('op', 'on')} ${v.naam}` : zeg('Je ligt voorop', 'You are in the lead'), 1.4); return;
  }
  beeld.zetPoorten(race!.poorten, race!.bij); if (w === 'mis') { geluid.mis(); hud.meld(zeg(`Poort gemist, plus ${tuning.race.straf} seconden`, `Gate missed, plus ${tuning.race.straf} seconds`), 1.4); return; }
  geluid.bel(race!.bij); const p = race!.poorten[race!.bij - 1], v = race!.eind - p.tijd * rivaal!.deel; if (w === 'door') hud.meld(`${v > 0 ? '+' : '−'}${nl(Math.abs(v), 1)} s ${zeg('op', 'on')} ${naam(rivaal!.naam)}`, 1.4);
}

const poortNu = (r: Race) => `${zeg('poort', 'gate')} ${Math.min(r.bij + 1, r.poorten.length)} ${zeg('van', 'of')} ${r.poorten.length}`;
/** De regels boven in beeld; per soort vlucht een andere klok. */
function klokStand() {
  if (take) { hud.accu(1 - take.avond, `${nl(Math.round(take.s.punten))} ${zeg('punten', 'points')}`, VERLOOP?.klok(take.avond), VERLOOP?.peil); if (VERLOOP) hud.haast(VERLOOP.haast(take.avond)); hud.doelen(take.s.opdrachten, baan.opdrachten.map(o => o.soort), wenk?.nummer ?? -1); hud.flow(take.s.flow); }
  else if (samen && race) hud.klok(nl(Math.floor(race.eind * 10) / 10, 1), `${samen.anderen.size ? `${rang(samen.plaats)} ${zeg('van', 'of')} ${samen.anderen.size + 1}, ` : ''}${poortNu(race)}`, race.bij / race.poorten.length);
  else if (race) hud.klok(nl(Math.floor(race.eind * 10) / 10, 1), poortNu(race), race.bij / race.poorten.length);
  else hud.klok(nl(Math.floor(tijd * 10) / 10, 1), lampjes(teller.gepakt), tijd / tuning.proef.doel);
}
const scherm = new Vector3();
const bezet = [0, 1, 2, 3].map(() => ({ x: 0, y: 0 }));
/** Bordjes bij de plekken van je opdrachten, zolang ze voor je liggen en niet te ver weg zijn. In het midden blijven ze onder de accu en de punten (140 beeldpunten). */
const zoeker = { x: 0, y: 0, h: 0 };
function bordStand() {
  let n = 0; if (fase === 'vliegt' && take) for (const m of borden) {
    if (n > 3 || take.kaderNu?.landmark.naam === m.naam) continue; const d = scherm.copy(m.pos).distanceTo(oog.pos); if (d > m.ver || d < 7) continue;
    scherm.project(beeld.cam); const x = scherm.x / 2 + 0.5, onder = Math.max(0.27, (140 / draai.hoog) * Math.min(1, Math.max(0, (230 - Math.abs(x - 0.5) * draai.breed) / 70))), y = Math.min(0.8, Math.max(onder, 0.5 - scherm.y / 2)); if (scherm.z > 1 || Math.abs(scherm.x) > 0.94 || bezet.slice(0, n).some(q => Math.abs(q.x - x) < 0.2 && Math.abs(q.y - y) < 0.09) || (zoeker.h && Math.abs(zoeker.x - x) < 0.2 && Math.abs(zoeker.y - y) < zoeker.h / 2 + 0.06)) continue; // geen twee bordjes over elkaar, en geen bordje door de zoeker
    bezet[n].x = x; bezet[n].y = y; hud.merk(n++, { tekst: m.tekst, soort: m.soort, nu: wenk?.nummer === m.nummer && wenker!.naam === m.naam, x, y, helder: Math.min(1, (m.ver - d) / 14, (d - 7) / 5) });
  }
  for (; n < 4; n++) hud.merk(n, null);
}
function kaderStand() {
  const k = fase === 'vliegt' ? take?.kaderNu : null; zoeker.h = 0; if (!k) return hud.kader();
  const d = scherm.copy(k.landmark.pos).distanceTo(oog.pos); scherm.project(beeld.cam); zoeker.x = Math.min(0.8, Math.max(0.2, scherm.x / 2 + 0.5)); zoeker.y = Math.min(0.7, Math.max(0.3, 0.5 - scherm.y / 2)); zoeker.h = Math.min(0.62, Math.max(0.2, (k.landmark.straal / d) * 0.62)); hud.kader(zoeker.x, zoeker.y, zoeker.h, k.deel);
}

// ---- einde van een take of race, met de herhaling erachter
function eindTake(reden: Reden) {
  const T = take!, S = baanStand(bewaard, baan.id); laatsteUitslag = T.klaar(t, reden); if (reden === 'thuis') { const e = 1000 + 10 * Math.round(T.over); laatsteUitslag.slot += e; laatsteUitslag.punten += e; laatsteUitslag.keurmerken.push(VERLOOP!.tekst.merk); } laatsteUitslag.opdrachten.forEach((aan, i) => { if (aan) S.gehaald[i] = true; }); laatste = T.lijn; nieuweFilms = plak(album, baan, laatste, T.s.momenten, bewaard.stijl, laatsteUitslag.punten); if (nieuweFilms.length) { bewaarPlakboek(album); albumscherm.vers(nieuweFilms); } uitlegAf = true; bewaard.takes++; duimen.laatLos(); rol.weg(); hud.leeg(); hud.toon(null); hud.flow(null); beeld.zetLichtjes(teller.aan, false);
  record = laatsteUitslag.punten > (S.shot?.punten ?? 0) && geschikt(laatste); if (record) S.shot = { punten: laatsteUitslag.punten, lijn: laatste.bewaar() };
  bewaar(bewaard); gemeld = laatsteUitslag.punten > 0 ? scores.meldTake(baan.id, laatsteUitslag) : null; deelWeg(); if (reden === 'thuis') { naarFase('leeg'); geluid.voorval('thuis'); wit = rustig ? 0.6 : 1.35; } else if (reden === 'accu') { naarFase('leeg'); if (VERLOOP) hud.meld(VERLOOP.tekst.over, 3); else { geluid.leeg(); hud.meld(zeg('De accu is leeg', 'The battery is empty'), 1.6); } } else naarUitslag();
}
let laatsteUitslag: ReturnType<Take['klaar']>, record = false;
/** Je bent binnen, of je stopt. De anderen vliegen door en komen vanzelf in de lijst. */
function eindSamen(gestopt: boolean) {
  const S = baanStand(bewaard, baan.id), R = race!; if (gestopt) samen!.uit = true; else { samen!.eind = R.eind; record = R.eind < besteRace; if (record) { besteRace = R.eind; S.ronde = R.eind; bewaar(bewaard); } if (samen!.plaats === 1) geluid.carillon(); }
  kamer()?.stand(samen!.splits, samen!.eind, gestopt); if (gestopt) record = false; duimen.laatLos(); hud.leeg(); hud.toon(null); beeld.zetPoorten(null); naarUitslag(); if (!gestopt) toonPlek(scores.meldRace(baan.id, R.eind, R.tijd));
}
const stopSamen = () => eindSamen(true);
let gemeld: Promise<Gemeld> | null = null;
/** Naast je punten: op welke plek je staat, of waarom nog niet. */
let plekBeurt = 0; let plekDoe: () => void = () => {};
function toonPlek(p: Promise<Gemeld>) {
  const beurt = ++plekBeurt, k = $('plek'), zet = (groot: string, klein: string, doe: (() => void) | null) => { (k.firstElementChild as HTMLElement).textContent = groot; k.lastElementChild!.textContent = klein; k.classList.toggle('los', !doe); (k as HTMLButtonElement).disabled = !doe; plekDoe = doe ?? (() => {}); k.hidden = false; }; k.hidden = true;
  const naarBord = () => { const race_ = !!race; if (samen) { kamerscherm.verlaat(); } naarBordscherm(race_ ? 'race' : 'take'); };
  void p.then(g => {
    if (beurt !== plekBeurt || fase !== 'uitslag') return;
    if (g.stand === 'geplaatst') { const w = g.week?.plek, a = g.altijd?.plek; const ooit = !!a && (a <= 10 || !w); if (w || a) zet(rang((ooit ? a : w)!), ooit ? zeg('van altijd', 'of all time') : zeg('deze week', 'this week'), naarBord); }
    else if (g.stand === 'naam') zet('', zeg('Zet op het scorebord', 'Put it on the scoreboard'), () => { void vraagNaam(scores).then(goed => { if (goed && fase === 'uitslag') toonPlek(scores.rij(bewaard.wacht.at(-1))); }); });
    else if (g.stand === 'wacht') zet('', zeg('Scorebord volgt later', 'Scoreboard comes later'), null);
  });
}
function eindRace() {
  if (samen) return eindSamen(false);
  const R = race!, nummer = lijnNummer(R.lijn); record = R.eind < besteRace; if (record) { besteRace = R.eind; baanStand(bewaard, baan.id).race = { lijn: nummer, tijd: R.eind }; bewaar(bewaard); }
  if (R.eind < rivaal!.tijd) geluid.carillon(); duimen.laatLos(); hud.leeg(); hud.toon(null); beeld.zetPoorten(null); naarUitslag();
}
/** De nieuwste foto's gaan bovenop de waaier op het startscherm. */
function voorblad() {
  if (!nieuweFilms.length) return; const vers = nieuweFilms.flatMap(id => { const doek = rol.van(Number(id.split('.')[1])).at(-1); return doek ? [{ id, foto: klein(doek) }] : []; }).reverse(); nieuweFilms = []; if (!vers.length) return; album.voor = [...vers, ...album.voor.filter(v => !vers.some(x => x.id === v.id))].slice(0, 3); bewaarPlakboek(album);
}
/** Opdrachten die je haalde voordat er een album was: je beste take van die route wordt nog eens nagevlogen, een paar duizendsten van een seconde per beeld, en levert zo alsnog zijn films op. */
function zoekTerug(ms: number) {
  if (!nazoek) {
    const b = BANEN.find(x => !album.gezocht.includes(x.id)); if (!b) return; const S = bewaard.banen[b.id], o = S?.gehaald.some((g, i) => g && !album.films[sleutel(b.id, i)]) ? Opname.lees(S.shot?.lijn) : null;
    if (!o) { album.gezocht.push(b.id); if (album.gezocht.length === BANEN.length) bewaarPlakboek(album); return; } nazoek = { b, o, werk: vliegNa(o, b, omgeving, bomen) };
  }
  const { b, o, werk } = nazoek, eind = performance.now() + ms; let r = werk.next(); while (!r.done && performance.now() < eind) r = werk.next(); if (!r.done) return;
  const S = baanStand(bewaard, b.id), ids = plak(album, b, o, r.value, bewaard.stijl, S.shot?.punten ?? 0, S.gehaald.map((g, i) => g && !album.films[sleutel(b.id, i)])); nazoek = null; album.gezocht.push(b.id); bewaarPlakboek(album); albumscherm.vers(ids);
}
/** Het licht op elk moment van de herhaling. In een vlucht met een verhaal gebeurt dan ook alles opnieuw. */
const lichtVan = ([a, b]: [number, number], duur: number) => (s: number) => { if (take && VERLOOP) { VERLOOP.toon(s); return 0.08 + 0.92 * VERLOOP.licht(s); } return a + (b - a) * (s / duur); };
function naarUitslag() {
  naarFase('uitslag'); hud.leeg(); for (const i of [0, 1, 2]) beeld.zetDrone(i, null); void wakker?.release().catch(() => {}); wakker = null;
  const o = race ? race.herhaling : laatste!; regie = o.duur > 1.5 ? { r: new Regie(o, omgeving), o, tijd: 0, avond: lichtVan(race ? [0.45, 0.45] : [0.08, avondNu()], o.duur) } : null;
  const lijn = o.duur > 1.5 ? hoogtepuntenNu() : null; kaart = lijn && new Kaart(beeld, punten(o), lijn, rustig, $('uitslag')); $('wissel').hidden = !kaart || !regie; metKaart = !!kaart; flits();
  $('plek').hidden = true; plekBeurt++; if (samen) toonSamen(samen, race!, besteRace, record); else if (race) toonRace(race, besteRace, record); else { toonTake(laatsteUitslag, baan.naam, record, geschikt(laatste), VERLOOP); keurVers(); }
  teMaken = take && regie ? take.s.momenten.flatMap(m => { const nummer = baan.opdrachten.findIndex(o => m.soort === 'opdracht' && m.naam === o.soort); return nummer < 0 || m.naam === 'iconen' ? [] : [{ nummer, tijd: m.tijd }]; }) : [];
  wissel(metKaart); if (take && gemeld) toonPlek(gemeld);
}
/** Bij een precieze vlucht of een filmshot hoort ook een foto van buitenaf, met je drone erop. Die maken we hier, onder de flits waarmee de uitslag begint: tijdens het vliegen zou het een hapering geven. */
function maakFoto() {
  const m = teMaken.shift()!, R = regie!, schuif = beeld.schuif, c = R.r.bij(m.tijd, 0, omheen(m.nummer), true); beeld.schuif = 0; beeld.zetSfeer(bewaard.stijl, R.avond(m.tijd)); R.o.op(m.tijd, geest); beeld.zetDrone(0, geest, 1.9); beeld.flits(0); beeld.film(c.pos, c.naar, c.hoek, c.rol, klok);
  rol.fotos.push({ nummer: m.nummer, tijd: m.tijd, doek: kiek($<HTMLCanvasElement>('doek')) }); beeld.schuif = schuif; beeld.flits(wit * wit); if (metKaart) { beeld.zetSfeer('pijpaarde', 0.4, klei); beeld.zetDrone(0, null); } keurVers();
}
/** Waar het moment om draait, als dat een toren is. */
const omheen = (nummer: number) => { const d = baan.opdrachten[nummer].doel; return d.wat === 'rondje' || d.wat === 'zweef' ? vind(d.om).pos : null; };
const keurVers = () => { if (take) toonKeur(baan.opdrachten, take.s.opdrachten, i => rol.van(i), rustig, regie ? toonStuk : null, stukVan); };
/** Een tik op een foto speelt dat stukje van je vlucht, steeds opnieuw. Nog een tik brengt de kaart terug. */
function toonStuk(nummer: number) {
  if (!regie) return; flits(); if (nummer === stukVan) { wissel(true); return; } const o = baan.opdrachten[nummer], d = o.doel, eigen = d.wat === 'iconen', duur = filmDuur(o), om = omheen(nummer); wissel(false);
  stukken = [...new Set(rol.fotos.filter(f => f.nummer === nummer).map(f => f.tijd))].sort((a, b) => a - b).map(tijd => ({ van: Math.max(0, tijd - duur), tot: Math.min(regie!.o.duur, tijd + 0.9), eigen, om })); if (!stukken.length) { stukken = null; return; }
  stukNu = 0; stukNieuw = true; regie.tijd = stukken[0].van; stukVan = nummer; $('filmtekst').textContent = o.tekst; $('filmtekst').hidden = false; keurVers();
}
const hoogtepuntenNu = () => (race ? race.misPlek.slice(0, 4).map(p => ({ tekst: zeg('Poort gemist', 'Missed gate'), pos: p.pos.clone(), tijd: p.tijd * (race!.tijd / race!.lijn.duur) })) : hoogtepunten(laatste!, take!.s.momenten, { d: take!.s.dichtst, tijd: take!.s.dichtstOp }));
/** Naast de uitslag zie je de kaart met je lijn, of de film van je vlucht. */
function wissel(naarKaart: boolean) {
  stukken = null; $('filmtekst').hidden = true; if (stukVan >= 0) { stukVan = -1; keurVers(); }
  metKaart = naarKaart && !!kaart; if (kaart) $('wissel').textContent = metKaart ? zeg('Bekijk de film', 'Watch the film') : zeg('Bekijk de kaart', 'View the map'); $('kaartrand').hidden = !metKaart;
  if (metKaart) { beeld.zetSfeer('pijpaarde', 0.4, klei); beeld.zetDrone(0, null); } else { kaart?.toon(false); if (regie) regie.tijd = 0; beeld.schuif = draai.breed > 640 ? 0.2 : 0; }
}
function herhaal(dt: number) {
  if (metKaart && kaart) { kaart.stap(dt, klok, draai.breed, draai.hoog); return true; }
  if (!regie) return false; regie.tijd += dt; if (regie.tijd > regie.o.duur + 0.6) regie.tijd = 0; if (stukken && regie.tijd > stukken[stukNu].tot) { stukNu = (stukNu + 1) % stukken.length; regie.tijd = stukken[stukNu].van; stukNieuw = true; } const S = stukken?.[stukNu];
  const s = Math.min(regie.tijd, regie.o.duur); beeld.zetSfeer(bewaard.stijl, regie.avond(s)); regie.o.op(s, geest); const c = S ? regie.r.bij(s, dt, S.om, stukNieuw) : regie.r.op(s, dt); if (S) { c.eigen = S.eigen; stukNieuw = false; }
  beeld.zetDrone(0, c.eigen ? null : geest, 1.9); if (c.eigen) { oog.pos.copy(geest.pos); oog.yaw = geest.yaw; oog.rol = geest.rol; oog.klim = geest.klim; oog.vaart = tuning.vlucht.kruis; oog.schok = 0; return false; }
  beeld.film(c.pos, c.naar, c.hoek, bewaard.comfort.horizonVast ? 0 : c.rol, klok); return true;
}
/** De accu is leeg: het toestel remt af en zakt rustig, en dan volgt de uitslag. */
const slap = Object.assign(nieuweActies(6), { hoogte: -0.45, rem: 1 });
function landen(dt: number) { rest += dt; while (rest >= DT) { rest -= DT; bewaarVorige(); stap(t, slap, omgeving, DT); } if (take) VERLOOP?.toon(take.tijd + faseTijd); if (faseTijd > (laatsteUitslag.reden === 'thuis' ? 0.7 : VERLOOP ? 3 : 1.7)) naarUitslag(); }

/** Drie seconden terug, zichtbaar achteruit gevlogen. */
function terugspoelen() {
  const p = Math.min(1, faseTijd / 0.8), e = p * p * (3 - 2 * p); take!.lijn.op(Math.max(0, terugVan - tuning.take.terug * e), geest); t.pos.copy(geest.pos); t.yaw = geest.yaw; t.rol = geest.rol; t.klim = geest.klim; bewaarVorige(); beeld.flits(0.12 * Math.sin(p * Math.PI));
  if (p >= 1) { beeld.flits(0); take!.terug(t); VERLOOP?.terug(take!.tijd, take!.avond); deelWeg(); rol.terug(take!.tijd); wensen = []; verseBorden(); tijd = take!.tijd; bewaarVorige(); rest = 0; versneld = 0.3; naarFase('vliegt'); hud.meld(take!.kansen ? zeg(`Verder. Nog ${take!.kansen} keer terugspoelen`, `Go on. ${take!.kansen} ${take!.kansen === 1 ? 'rewind' : 'rewinds'} left`) : zeg('Verder. Dit is je laatste kans', 'Go on. This is your last chance'), 1.6); }
}

const resultaat = () => `${nl(Math.floor(tijd * 10) / 10, 1)} ${zeg('seconden', 'seconds')}, ${lampjes(teller.gepakt)}`;

function crash() {
  uitlegAf = true; geluid.klap(); rol.weg(); hud.wenk(null); hud.meld(''); hud.kader(); hud.cut(take ? (take.kansen ? zeg('We spoelen drie seconden terug.', 'Rewinding three seconds.') : `${nl(Math.round(take.s.punten))} ${zeg('punten', 'points')}`) : resultaat()); naarFase('cut');
  if (ronde) legVast();
}
function legVast() { noteer(ronde!, { tijd: Math.round(tijd * 100) / 100, lichtjes: teller.gepakt, fps: Math.round(tijden.uitslag.fps) }); bewaard.rondes[ronde!.besturing] = ronde!; bewaar(bewaard); }
function naCut() {
  if (take) { if (take.kansen && take.tijd > 0.5) { terugVan = take.tijd; geluid.spoel(); naarFase('terug'); } else if (take.tijd > 6) eindTake('crash'); else startPoging(); return; }
  if (ronde && rondeStand(ronde).testerKlaar) toonKlaar(); else startPoging();
}
function eindPoging() { uitlegAf = true; legVast(); if (rondeStand(ronde!).testerKlaar) toonKlaar(); else { hud.cut(`${resultaat()}. ${zeg('Nog niet genoeg lichtjes.', 'Not enough lights yet.')}`); naarFase('cut'); } }

function toonKlaar() {
  const s = rondeStand(ronde!), laatste = ronde!.testers.at(-1)!, goed = laatste.some(gehaald), beste = laatste.find(gehaald) ?? laatste.reduce((a, b) => (b.lichtjes > a.lichtjes ? b : a)), P = tuning.proef;
  naarFase('klaar'); duimen.laatLos(); hud.leeg(); hud.toon(null);
  $('klaarkop').textContent = s.alles ? (s.oordeel === 'gehaald' ? zeg('De toets is gehaald', 'The test is passed') : zeg('De toets is niet gehaald', 'The test is not passed')) : `Tester ${ronde!.testers.length} ${goed ? zeg('heeft het gehaald', 'made it') : zeg('is klaar', 'is done')}`;
  $('klaartekst').textContent = s.alles ? zeg(`${s.geslaagd} van de ${P.testers} testers haalden het. Nodig waren er ${P.nodig}.`, `${s.geslaagd} of ${P.testers} testers made it. ${P.nodig} were needed.`)
    : `${goed ? zeg(`In poging ${laatste.length}, met ${lampjes(beste.lichtjes)}`, `On attempt ${laatste.length}, with ${lampjes(beste.lichtjes)}`) : laatste.some(zonderCrash) ? zeg('Wel 20 seconden gevlogen, maar te weinig lichtjes', 'Flew for 20 seconds, but with too few lights') : zeg('Drie keer gecrasht', 'Three crashes')}. ${zeg('Geef de telefoon door.', 'Pass the phone on.')}`;
  $('volgende').hidden = s.alles; $('volgende').textContent = `Start tester ${s.tester}`; $('klaar').hidden = false;
}

function pauzeer() {
  if ((fase !== 'vliegt' && fase !== 'aanloop') || samen) return; // een race met vrienden wacht niet
  naarFase('pauze'); duimen.laatLos(); toetsen.laatLos(); hud.leeg();
  $('pauzetekst').textContent = besturing === 'kantelen' ? zeg('Houd je telefoon weer als een stuur en vlieg verder.', 'Hold your phone like a steering wheel again and fly on.') : zeg('Je hangt stil in de lucht.', 'You are hovering in mid-air.'); $('pauze').hidden = false;
}
function hervatten() { geluid.start(); void blijfWakker(); $('pauze').hidden = true; nul = null; stilTijd = 0; hervat = true; draai.legUit(); naarFase('aanloop'); }

/** Kies je route. Het kleimodel van de stad ligt ernaast. */
function naarRoutes() {
  naarFase('routes'); $('menu').hidden = true; menubeeld.weg(); beeld.schuif = 0; beeld.zetSfeer('pijpaarde', 0.4, klei); routes.open(); flits();
}
/** Zet alles van de vlucht uit. Daarna komt er een ander scherm. */
function opruimen() {
  routes.dicht(); kamerscherm.dicht(); bordscherm.dicht(); albumscherm.dicht(); voorblad(); take = race = samen = null; regie = null; VERLOOP?.rust(); deelWeg(); rol.leeg(); kaart?.toon(false); kaart = null; beeld.schuif = 0; for (const i of [0, 1, 2]) beeld.zetDrone(i, null); for (let i = 0; i < 8; i++) beeld.zetAnder(i, null); beeld.zetPoorten(null); $('uitslag').hidden = true; hud.flow(null); duimen.laatLos(); toetsen.laatLos(); hud.leeg(); hud.toon(null); $('klaar').hidden = $('pauze').hidden = true;
  kantel.stop(); ronde = null; beeld.zetLichtjes(teller.aan, false); beeld.zetSpoor(null); $('slot').hidden = true; draai.zet(false); $('menu').hidden = true; menubeeld.weg();
}
function naarMenu() {
  if (fase === 'vliegt' && take && take.tijd > 3) return eindTake('zelf');
  if (samen && fase === 'vliegt') return stopSamen(); if (samen && kamer() && fase !== 'uitslag') return naarKamer();
  naarFase('menu'); kamerscherm.verlaat(); opruimen(); menuLicht(); void wakker?.release().catch(() => {}); wakker = null;
  $('menu').hidden = false; menuTekst(); menubeeld.begin(false); flits();
}
/** Het racescherm: de zaal als je al in een race zit, en anders de keuze. */
function naarKamer(code = '') { naarFase('kamer'); opruimen(); kamer()?.terug(); beeld.zetSfeer('pijpaarde', 0.4, klei); kamerscherm.open(code); flits(); }
function naarBordscherm(s: 'take' | 'race' = 'take') { naarFase('bord'); opruimen(); beeld.zetSfeer('pijpaarde', 0.4, klei); bordscherm.open(baanVan(bewaard.baan), s); flits(); }
/** Je takes, je kaartjes en je vondsten, met foto's en films. */
function naarAlbum() { naarFase('album'); opruimen(); albumscherm.open(); }
/** Vanuit het album naar de keuze van een route. */
function kiesVanuitAlbum(b: Baan) { bewaard.baan = b.id; bewaar(bewaard); albumscherm.dicht(); naarRoutes(); }
const besturingNu = (): Besturing => (Kantel.mogelijk ? (bewaard.besturing ?? 'kantelen') : 'duimen');
function menuTekst() {
  const b = bewaard, standen = BANEN.map(x => b.banen[x.id]), n = standen.reduce((s, x) => s + (x?.gehaald.filter(Boolean).length ?? 0), 0);
  $('albumknop').hidden = !b.takes; $('albumstand').textContent = zeg(`${n} van ${BANEN.length * 3} opdrachten`, `${n} of ${BANEN.length * 3} missions`); waaier($('waaier'), album.voor);
  $('sturen').hidden = !Kantel.mogelijk; for (const k of $('sturen').querySelectorAll('button')) k.setAttribute('aria-pressed', String(k.dataset.v === besturingNu()));
  $('onder').hidden = false; $('moment').setAttribute('aria-checked', String(b.stijl === 'pijpaarde'));
  const kantelt = besturingNu() === 'kantelen'; $('tip').textContent = zonderKantel || (kantelt ? (b.scherm.vast === false ? zeg('Zet je scherm vast met staandvergrendeling. Dan klapt het beeld niet om als je kantelt.', 'Turn on portrait orientation lock. Then the picture won\'t flip when you tilt.') : b.scherm.vast && (navigator as { standalone?: boolean }).standalone === false ? zeg('Zet Rakelings via Deel op je beginscherm. Dan vlieg je zonder adresbalk.', 'Add Rakelings to your home screen with Share. Then you fly without the address bar.') : zeg('Houd je telefoon straks op zijn kant, als een stuur.', 'Hold your phone on its side, like a steering wheel.')) : grof ? zeg('Links sturen, rechts gas en rem.', 'Steer on the left, gas and brake on the right.') : zeg('Pijltjes om te sturen, W voor gas, S om te remmen.', 'Arrow keys to steer, W for gas, S to brake.'));
}

function lus(nu: number) {
  requestAnimationFrame(lus);
  const dt = Math.min(0.1, Math.max(0, (nu - vorigNu) / 1000)); vorigNu = nu;
  if (document.hidden || stil) return;
  klok += dt; faseTijd += dt; if (wit > 0) { wit = Math.max(0, wit - dt * 1.7); beeld.flits(wit * wit); }
  if (klok > 1 && (fase !== 'album' || albumscherm.film) && fase !== 'voorspel' && kwaliteit.meet(dt)) maat(); // vóór het tekenen: van maat veranderen wist het beeld
  let getekend = false;
  if (fase === 'menu') { if (faseTijd > 1.5) { zoekTerug(2); const w = albumscherm.voorWaaier(dt); if (w) { album.voor.push({ id: w.id, foto: klein(w.doek) }); bewaarPlakboek(album); waaier($('waaier'), album.voor); } } menubeeld.stap(dt, klok); getekend = true; }
  else if (fase === 'album') { zoekTerug(6); albumscherm.stap(dt); getekend = true; }
  else if (fase === 'kamer' || fase === 'bord') { (fase === 'kamer' ? kamerscherm : bordscherm).kaart?.stap(dt, klok, draai.breed, draai.hoog); getekend = true; }
  else if (fase === 'voorspel' && (getekend = voorspel(dt))) { /* de camera vliegt zelf */ }
  else if (fase === 'routes') { routes.kaart?.stap(dt, klok, draai.breed, draai.hoog); getekend = true; }
  else if (fase === 'uitslag') { if (teMaken.length) maakFoto(); else if (nieuweFilms.length && faseTijd > 1) voorblad(); getekend = herhaal(dt); if (samen && (lijstKlok += dt) > 0.4) { lijstKlok = 0; if (kamer()?.plan) for (const a of samen.anderen.values()) if (a.eind === null && !kamer()!.aanwezig(a.wie.id)) a.uit = true; toonSamen(samen, race!, besteRace, record); } }
  else {
    leesInvoer(); if (fase === 'terug') terugspoelen();
    if (fase === 'slot') { draai.legUit(true); stilTijd = draai.vast ? stilTijd + dt : 0; if (stilTijd > 0.4) slotKlaar(true); }
    else if (fase === 'aanloop') { aanloop(dt); bewaarVorige(); } else if (fase === 'start') { aftellen(dt); bewaarVorige(); } else if (fase === 'vliegt') { tijden.voeg(dt); vlieg(dt); } else if (fase === 'leeg') landen(dt); else if (fase === 'cut' && faseTijd > tuning.ritme.klap) { hud.cut(null); naCut(); }
    const a = fase === 'vliegt' || fase === 'leeg' ? rest / DT : 1; // teken tussen de laatste twee stappen in, dan blijft het beeld vloeiend
    oog.pos.lerpVectors(vorige.pos, t.pos, a); oog.yaw = vorige.yaw + (t.yaw - vorige.yaw) * a; oog.rol = vorige.rol + (t.rol - vorige.rol) * a; oog.klim = vorige.klim + (t.klim - vorige.klim) * a;
    oog.vaart = t.vel.length(); oog.schok = fase === 'cut' ? Math.max(0, 1 - faseTijd * 3) : 0;
    if (race && rivaal) { const toon = (i: number, g: Tegenstander | null) => { if (!g || fase === 'klaar') return beeld.zetDrone(i, null); race!.geest(g, geest); beeld.zetDrone(i, geest.pos.distanceTo(oog.pos) > 1.1 ? geest : null, 2.2); }; toon(2, rivaal); const eigen = race.tegen.find(g => g.deel === 1)!; toon(1, eigen === rivaal ? null : eigen); }
    if (fase !== 'klaar') { wenkStand(dt); klokStand(); hud.nabij(fase === 'vliegt' ? t.dichtst : 99, t.kant, t.bocht, bewaard.comfort.rustigeRand); hud.pedalen(acties.gas, acties.rem, oog.vaart, fase === 'vliegt' ? tip() : null, duimen.gebruiktNu); }
  }
  geluid.volg(fase === 'vliegt' || fase === 'aanloop' || fase === 'start', oog.vaart, t.bocht, Math.max(0, (1.2 - t.dichtst) / 1.2), beeld.gerommel); geluid.zaal(fase === 'vliegt' || fase === 'aanloop' || fase === 'start' ? beeld.klinkt : null); geluid.muziek.volg(MOMENT[fase], oog.vaart, take ? take.s.flow : 1, fase === 'uitslag' ? record : !!race); geluid.omringd(fase === 'vliegt' || fase === 'aanloop' || fase === 'start' ? oog : null, klok);
  if (kantel.u) sensorOud += (performance.now() - kantel.tijdstip - sensorOud) * 0.05;
  if (fase === 'vliegt') { const s = straten.stap(t.pos, t.vel, omgeving, dt); if (s) hud.straat(s); } else hud.straat(null);
  wijsWeg(dt); if (!getekend) beeld.teken(oog, klok, dt, bewaard.comfort); if (wensen.length) neemFotos(); if (beeld.opgevlogen > 1 && fase === 'vliegt') geluid.wieken();
  if (samen && (fase === 'vliegt' || fase === 'start' || fase === 'aanloop')) tekenAnderen(dt); kaderStand(); bordStand();
  meter(dt);
}

function meter(dt: number) {
  const m = $('meter'); if ((m.hidden = !bewaard.meetpaneel || !(actief() || fase === 'pauze'))) return;
  if ((meterTijd += dt) < 0.4) return; meterTijd = 0;
  const f = tijden.uitslag, c = beeld.cijfers;
  m.textContent = [EN ? `frames  ${nl(f.fps)} per s, slowest 1%: ${nl(f.traagste)}` : `beeld   ${nl(f.fps)} per s, traagste 1%: ${nl(f.traagste)}`, EN ? `sharpness ${nl(c.px, 2)}, ${nl(c.driehoeken)} triangles, ${c.oproepen} draw calls` : `scherpte ${nl(c.px, 2)}, ${nl(c.driehoeken)} driehoeken, ${c.oproepen} opdrachten`,
    besturing === 'kantelen' ? `sensor  ${nl(kantel.hz)} per s, ${nl(sensorOud)} ms ${zeg('oud bij tekenen', 'old when drawn')}` : zeg('sensor  uit', 'sensor  off'), EN ? `input   turn ${nl(acties.bocht, 2)}, height ${nl(acties.hoogte, 2)}` : `invoer  bocht ${nl(acties.bocht, 2)}, hoogte ${nl(acties.hoogte, 2)}`].join('\n');
}

/** De leider gaf het startsein, en jij was klaar. */
function startSamen(p: Plan) { zetBaan(baanVan(p.baan)); samen = new Samenrace(p.wie, kamer()!.ik.id); if (kamer()!.benLeider) { bewaard.baan = p.baan; bewaar(bewaard); } vertrek(samenMet, 'samen'); }

async function laad() {
  draai.legUit();
  try {
    if (typeof DecompressionStream === 'undefined') throw new Error('oud');
    await voorfilm.klaarOmTeLaden; const g = await laadStad(bewaard.stijl, () => { voorfilm.naar(0.72, 3); return voorfilm.adem(); });
    omgeving = maakOmgeving(g.stad.bots, g.stad.botsStijl, () => bewaard.stijl); zetBaan(BANEN[0]);
    voorfilm.naar(0.95, 5); await voorfilm.adem(); beeld = new Beeld($<HTMLCanvasElement>('doek'), g, teller.lichtjes); beeld.zetLichtjes(teller.aan, false); menuLicht(); await beeld.klaar();
    mensen = g.stad.groepen.filter(x => x.loopt || x.rond || x.mens); bomen = Float32Array.from([...g.bomen].flatMap((v, i, a) => (i % 3 || boomMaat(a[i + 2]).soort > 0 && boomMaat(a[i + 2]).soort % 2 < 1 ? [] : [v / 40, -a[i + 1] / 40, boomMaat(a[i + 2]).straal]))); kwaliteit.kies(bewaard.beeld);
    maat(); $('start').hidden = false; menuTekst(); menubeeld = new Menubeeld(beeld, rustig); const spoor = (b: Baan) => slingerVan(b).gids; routes = new Routes(beeld, rustig, bewaard, spoor); bordscherm = new Bordscherm(beeld, rustig, scores, spoor); albumscherm = new Albumscherm({ beeld, bewaard, album, omgeving, bomen, rustig, oog, klok: () => klok, gids: spoor, vlieg: kiesVanuitAlbum, flits, menuknop: aan => { $('naarmenu').hidden = !aan; } }); kamerscherm = new Kamerscherm(beeld, rustig, scores, spoor, {
      get begin() { return bewaard.baan; }, klaarzetten: async () => { samenMet = await klaarzetten(besturingNu()); },
      oren: { anders: () => kamerscherm.toon(), start: startSamen, plek: (van, d) => samen?.anderen.get(van)?.plekken(d, raceNu()), stand: (van, s, e, uit) => samen?.hoor(van, s, e, uit), dicht: () => { kamerscherm.kamer = null; if (samen) naarMenu(); else kamerscherm.toon(); } },
    });
    menubeeld.begin(true); void scores.rij(); requestAnimationFrame(nu => { vorigNu = nu; lus(nu); }); await voorfilm.land(); // achter het laadscherm draait de stad nu al
    menubeeld.begin(true, innerWidth > innerHeight ? VERDER : 0); $('laad').hidden = true; $('menu').classList.remove('laadt'); voorfilm.weg(); klank(); void beeld.vulAan(); geluid.muziek.kies(bewaard.stijl); const met = /^#race=([A-Za-z]{5})$/.exec(location.hash); if (met) { history.replaceState(null, '', location.pathname); setTimeout(() => { if (fase === 'menu') naarKamer(met[1]); }, 0); }
  } catch (e) {
    console.error(e); voorfilm.mis((e as Error).message === 'oud' ? zeg('Deze browser is te oud voor het spel. Werk je toestel bij naar iOS 16.4 of nieuwer.', 'This browser is too old for the game. Update your device to iOS 16.4 or later.') : PLAATS.mis);
  }
}

// ---- knoppen
$('vliegknop').onclick = () => naarRoutes(); $('raceknop').onclick = () => naarKamer(); $('bordknop').onclick = () => naarBordscherm(); $('albumknop').onclick = naarAlbum; $('plek').onclick = () => plekDoe();
$('bordvlieg').onclick = () => { zetBaan(bordscherm.baan); bewaard.baan = baan.id; bewaar(bewaard); void begin(besturingNu(), 'take'); };
const kiesBaan = () => { zetBaan(routes.baan); bewaard.baan = baan.id; bewaar(bewaard); };
$('routevlieg').onclick = () => { kiesBaan(); void begin(besturingNu(), 'take'); };
$('routerace').onclick = () => { kiesBaan(); const o = Opname.lees(baanStand(bewaard, baan.id).shot?.lijn); if (geschikt(o)) { laatste = o; void begin(besturingNu(), 'race'); } };
for (const k of $('sturen').querySelectorAll('button')) k.onclick = () => { bewaard.besturing = k.dataset.v as Besturing; zonderKantel = ''; bewaar(bewaard); menuTekst(); };
$('wissel').onclick = () => { flits(); wissel(!metKaart); };
const verder_ = (s: Soort) => { soort = s; nul = null; geluid.start(); void blijfWakker(); if (besturing === 'kantelen') draai.legUit(); startPoging(); };
$('nogeens').onclick = () => (samen ? naarKamer() : verder_('take')); $('racen').onclick = () => verder_('race');
$('stop').onclick = $('naarmenu').onclick = $('pauzestop').onclick = $('slotstop').onclick = $('klaarstop').onclick = naarMenu; $('uitslagstop').onclick = () => { naarMenu(); naarRoutes(); };
$('slotverder').onclick = () => slotKlaar(false); $('nul').onclick = zetNul; $('verder').onclick = hervatten;
$('volgende').onclick = () => { nul = null; uitlegAf = false; duimen.gebruikt = { links: false, rechts: false }; geluid.start(); startPoging(); };
document.addEventListener('visibilitychange', () => { geluid.slaap(document.hidden); if (document.hidden) pauzeer(); });
/** Soms pakt een telefoon de grafische chip af, bijvoorbeeld als het spel lang op de achtergrond stond. De stad is daar dan weg. Laad opnieuw zodra er weer iemand kijkt, en hooguit eens per halve minuut. */
$('doek').addEventListener('webglcontextlost', () => {
  const weer = () => { if (document.hidden) return; let over = 0; try { over = Number(sessionStorage.getItem('rakelings.weer')) + 30_000 - Date.now(); if (over <= 0) sessionStorage.setItem('rakelings.weer', String(Date.now())); } catch { /* privévenster: dan zonder wachten */ } if (over > 0) setTimeout(weer, over); else location.reload(); };
  stil = true; document.addEventListener('visibilitychange', weer); weer();
});
for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => geluid.start(), { capture: true, passive: true }); // geluid mag pas na een tik; na een telefoontje is er weer een nodig
const nieuwMoment = () => { flits(); menuLicht(); geluid.muziek.kies(bewaard.stijl); $('moment').setAttribute('aria-checked', String(bewaard.stijl === 'pijpaarde')); };
koppelSchuif($('moment'), () => bewaard.stijl === 'pijpaarde', winter => { bewaard.stijl = winter ? 'pijpaarde' : 'goud'; bewaar(bewaard); nieuwMoment(); });
koppelPanelen(bewaard, id => { if (id === 'beeld') { kwaliteit.kies(bewaard.beeld); maat(); } if (id === 'stijl') nieuwMoment(); if (id === 'geluid') klank(); }, aan => { menubeeld.open = aan; $('menu').classList.toggle('dicht', aan); }, (b, r) => { zetBaan(BANEN[0]); void begin(b, 'proef', r); }, scores); koppelNaam(scores); addEventListener('pagehide', () => kamerscherm?.verlaat()); addEventListener('focusout', () => setTimeout(() => scrollTo(0, 0), 80)); // het toetsenbord van iOS schuift de pagina omhoog en laat hem soms staan
void laad();

if (import.meta.env.DEV || import.meta.env.MODE === 'proef') Object.assign(globalThis, { rakelings: { t, acties, kantel, draai, geluid, get fase() { return fase; }, get tijd() { return tijd; }, get take() { return take; }, get race() { return race; }, get regie() { return regie; }, get kaart() { return kaart; }, get menubeeld() { return menubeeld; }, get routes() { return routes; }, album, get albumscherm() { return albumscherm; }, get samen() { return samen; }, get kamer() { return kamer(); }, scores, get baan() { return baan; }, zetBaan: (id: string) => zetBaan(baanVan(id)), bewaard, get lichtjes() { return teller.lichtjes; }, get gepakt() { return teller.gepakt; }, get gids() { return gids; }, get cijfers() { return beeld.cijfers; }, get beeld() { return beeld; }, set stil(v: boolean) { stil = v; }, set bot(f: typeof bot) { bot = f; } } });
