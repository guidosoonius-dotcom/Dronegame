// Het album: van elke gehaalde opdracht een foto die je kunt aantikken, en dan speelt je eigen vlucht van dat moment. Ernaast de panden die je filmde en de verstopte dingen die je vond.
// Er is geen fotomap. De stad staat er al, dus het spel ontwikkelt de foto's zelf, achter het papier: het zet de camera terug op de plek van toen en maakt het beeld opnieuw. Dat gebeurt alleen voor wat je op het scherm ziet, en hooguit één per paar beelden.
import { Vector3 } from 'three';
import type { Beeld, Oog } from '../beeld/beeld';
import type { Stijl } from '../beeld/sfeer';
import { baanStand, type Bewaard } from '../opslag';
import { BANEN, KORT, type Baan } from '../route';
import type { Omgeving } from '../sim/vlucht';
import { opStuk, sleutel, type Album, type Filmpje } from '../spel/album';
import type { Gids } from '../spel/gids';
import { merken } from '../spel/opdrachten';
import type { Houding, Opname } from '../spel/opname';
import { LANDMARKS, vind, type Landmark } from '../spel/panden';
import { Regie } from '../spel/regie';
import { beeldhoek, pandDoel, uitkijk, vondstDoel, type Doelwit } from '../spel/uitkijk';
import { MAKER, MAKERS, VONDSTEN, ZOEK, type Vondst } from '../spel/vondsten';
import { kort, onderwerp } from '../spel/wenken';
import { heet, zeg } from '../taal';
import { tuning } from '../tuning';
import { dias, FOTO, kiek, type Uitsnede } from './fotorol';
import { $ } from './hud';
import { menuAvond } from './menu';
import { tekening } from './tegels';
import { teken } from './teken';

export type Blad = 'takes' | 'kaartjes' | 'verstopt';
const el = (soort: string, klasse = '', tekst = '') => { const e = document.createElement(soort); if (klasse) e.className = klasse; e.textContent = tekst; return e; };
const VERH = FOTO.b / FOTO.h, SVG = 'http://www.w3.org/2000/svg';
/** Hoeveel je er van een rijtje hebt. */
export const hoeveel = (l: readonly Vondst[], gevonden: readonly string[]) => l.filter(v => gevonden.includes(v.id)).length;

/** Eén foto maken: waar de camera staat, bij welk licht, en welk deel van het beeld de foto wordt. */
interface Opstelling { stijl: Stijl; avond: number; schiet(): Uitsnede | undefined }
/** Eén ding in het album: de foto's, en wat er speelt als je hem aantikt. */
interface Ding { id: string; stijl: Stijl; kop: string; sub: string; tekst: string; baan: Baan | null; standen: () => Opstelling[]; speel: (dt: number, nieuw: boolean) => boolean; fotos: HTMLCanvasElement[]; klaar: boolean; vak: HTMLElement | null }
interface Rol { o: Opname; r: Regie; op: number; eigen: boolean; om: Vector3 | null; wie: string | null }

export interface Spullen {
  beeld: Beeld; bewaard: Bewaard; album: Album; omgeving: Omgeving; bomen: Float32Array; rustig: boolean; oog: Oog; klok: () => number;
  gids: (b: Baan) => Gids; vlieg: (b: Baan) => void; flits: () => void; menuknop: (aan: boolean) => void;
}

export class Albumscherm {
  private blad: Blad = 'takes'; private dingen: Ding[] = []; private open_: { ding: Ding; nieuw: boolean } | null = null; private rol = 0; private readonly s: Spullen;
  /** De foto's die al ontwikkeld zijn, zolang het spel open blijft. */
  private readonly klaar = new Map<string, HTMLCanvasElement[]>();
  private bezig: { ding: Ding; standen: Opstelling[]; i: number; tel: number; tijd: number; fotos: HTMLCanvasElement[] } | null = null; private readonly gezien = new Set<Stijl>(); private wacht = 0;
  private readonly plekken = new Map<string, { pos: Vector3; doel: Vector3; zwaai: number }>(); private readonly geest: Houding = { pos: new Vector3(), yaw: 0, rol: 0, klim: 0 }; private readonly p = new Vector3(); private readonly q = new Vector3(); private lijnen: Vector3[] | null = null;

  constructor(s: Spullen) {
    this.s = s; this.gezien.add(s.bewaard.stijl); $('filmterug').onclick = () => this.dichtFilm(); $('filmvorige').onclick = () => this.blader(-1); $('filmvolgende').onclick = () => this.blader(1); $('filmvlieg').onclick = () => { const b = this.open_?.ding.baan; if (b) s.vlieg(b); };
    let van: number | null = null; const F = $('albumfilm'); F.addEventListener('pointerdown', e => { van = (e.target as HTMLElement).closest('button') ? null : e.clientX; }); F.addEventListener('pointerup', e => { if (van !== null && Math.abs(e.clientX - van) > 50) this.blader(e.clientX < van ? 1 : -1); van = null; });
    addEventListener('keydown', e => { if ($('album').hidden || !this.open_) return; if (e.key === 'Escape') this.dichtFilm(); else if (e.key === 'ArrowRight') this.blader(1); else if (e.key === 'ArrowLeft') this.blader(-1); });
  }

  get film() { return !!this.open_; }
  open(blad: Blad = this.blad) { $('album').hidden = false; $('album').classList.remove('film'); $('albumfilm').hidden = true; $('albumblad').hidden = false; this.open_ = null; this.wacht = 0; this.toon(blad); $('albumlijst').scrollTop = 0; }
  dicht() { if ($('album').hidden) return; $('album').hidden = true; this.open_ = null; this.bezig = null; this.dingen = []; $('albumlijst').replaceChildren(); this.s.beeld.zetDrone(0, null); }
  /** Er kwamen films bij: van deze opdrachten moet de foto opnieuw. */
  vers(ids: string[]) { for (const id of ids) this.klaar.delete(id); if (!$('album').hidden && !this.open_ && this.blad === 'takes') this.toon('takes'); }

  // ---- het papier
  private toon(blad: Blad) {
    this.blad = blad; this.bezig = null; this.dingen = []; const b = this.s.bewaard, L = $('albumlijst'), er = (n: number, van: number) => zeg(`${n} van ${van}`, `${n} of ${van}`), n = BANEN.reduce((s, x) => s + baanStand(b, x.id).gehaald.filter(Boolean).length, 0);
    const TABS: [Blad, string, number, number][] = [['takes', 'Takes', n, BANEN.length * 3], ['kaartjes', zeg('Kaartjes', 'Landmarks'), LANDMARKS.filter(l => b.kaartjes.includes(l.naam)).length, LANDMARKS.length], ['verstopt', zeg('Verstopt', 'Hidden gems'), hoeveel([...VONDSTEN, ...MAKERS], b.vondsten), VONDSTEN.length + MAKERS.length]];
    $('albumtabs').replaceChildren(...TABS.map(([k, naam, x, y]) => { const e = el('button', 'tab', naam); e.append(el('small', '', er(x, y))); e.setAttribute('aria-pressed', String(k === blad)); e.onclick = () => { if (this.blad === k) return; this.toon(k); L.scrollTop = 0; [...$('albumtabs').children].forEach(c => { if (c.getAttribute('aria-pressed') === 'true') (c as HTMLElement).focus({ preventScroll: true }); }); }; return e; }));
    L.className = blad; L.replaceChildren(...(blad === 'takes' ? this.takes() : blad === 'kaartjes' ? this.kaartjes() : this.verstopt())); [...L.querySelectorAll<HTMLElement>('.print')].forEach((e, i) => { e.style.setProperty('--r', `${[-0.9, 0.7, -0.4, 1, -0.7, 0.5, 0.9][i % 7]}deg`); e.style.setProperty('--i', String(Math.min(i, 9))); });
  }

  /** Een afdruk met de foto's erop. Zolang de foto nog niet ontwikkeld is, is het papier blanco. */
  private print(d: Ding, merk?: SVGElement) {
    const k = el('button', 'print') as HTMLButtonElement, v = (d.vak = el('span', 'dias')); this.dingen.push(d); const af = this.klaar.get(d.id); if (af) { d.fotos = af; d.klaar = true; v.replaceWith((d.vak = dias(af, this.s.rustig))); }
    k.append(d.vak, el('b', '', d.kop)); if (d.sub) k.append(el('small', '', d.sub)); const p = document.createElementNS(SVG, 'svg'), q = document.createElementNS(SVG, 'path'); p.setAttribute('viewBox', '0 0 24 24'); p.setAttribute('class', 'speel'); p.setAttribute('aria-hidden', 'true'); q.setAttribute('d', 'M8.5 6.5L17.5 12L8.5 17.5Z'); p.append(q); k.append(p); if (merk) k.append(merk);
    k.append(el('span', 'stem', d.baan ? zeg(', speel je take', ', play your take') : zeg(', bekijk', ', view'))); k.onclick = () => this.speel(d); return k;
  }
  private leeg(kop: string, tekst: string, merk: SVGElement | null, doe: (() => void) | null) { const e = el(doe ? 'button' : 'div', 'print leeg'), v = el('span', 'dias'); v.append(el('span', '', tekst)); e.append(v, el('b', '', kop)); if (merk) e.append(merk); if (doe) e.onclick = doe; return e; }

  private takes() {
    const b = this.s.bewaard, uit: HTMLElement[] = [], over: Baan[] = [];
    for (const x of BANEN) {
      const S = baanStand(b, x.id); if (!S.gehaald.some(Boolean)) { over.push(x); continue; } const rij = el('section', 'albumrij'), kop = el('header'), naam = el('h3', '', x.naam), n = S.gehaald.filter(Boolean).length; kop.append(tekening(x), naam, el('small', '', n === 3 ? zeg('Alles gehaald', 'All complete') : zeg(`${n} van 3 gehaald`, `${n} of 3 complete`)));
      rij.append(kop, ...x.opdrachten.map((o, i) => (S.gehaald[i] ? this.print(this.take(x, i), teken(o.soort, true)) : this.leeg(zeg('Nog te halen', 'Still to do'), o.tekst, teken(o.soort), () => this.s.vlieg(x))))); uit.push(rij);
    }
    if (over.length) { const r = el('section', 'albumrest'), g = el('div', 'tegels'); r.append(el('h3', '', uit.length ? zeg('Deze routes wachten nog op je', 'These routes are waiting for you') : zeg('Haal een opdracht en je take komt hier te staan. Kies een route:', 'Complete a mission and your take appears here. Choose a route:'))); g.append(...over.map((x, i) => { const k = el('button'); k.style.setProperty('--i', String(i)); k.append(tekening(x), el('span', '', KORT[x.id])); k.onclick = () => this.s.vlieg(x); return k; })); r.append(g); uit.push(r); }
    return uit;
  }
  private kaartjes() {
    const er = LANDMARKS.filter(l => this.s.bewaard.kaartjes.includes(l.naam)), over = LANDMARKS.length - er.length;
    return [...er.map(l => this.print(this.kijkje(`k.${l.naam}`, heet(l.naam), l.feit, () => pandDoel(l.pos, l.straal, l.van), this.s.bewaard.stijl))), ...(over ? [this.leeg(zeg(`Nog ${over} te filmen`, `${over} more to film`), zeg('Houd een bekend pand even midden in beeld, dan komt het hier te staan.', 'Keep a landmark in the middle of your shot for a moment, and it will appear here.'), null, null)] : [])];
  }
  private verstopt() {
    const b = this.s.bewaard, rij = (l: Vondst[]) => l.filter(v => b.vondsten.includes(v.id)).map(v => this.print(this.kijkje(`v.${v.id}`, v.kop, v.tekst, () => vondstDoel(this.p.set(...v.pos).clone(), v.straal, v.van), v.stijl ?? b.stijl))), over = VONDSTEN.length - hoeveel(VONDSTEN, b.vondsten), m = hoeveel(MAKERS, b.vondsten);
    return [...rij(VONDSTEN), ...(over ? [this.leeg(zeg(`Nog ${over} te vinden`, `${over} more to find`), ZOEK + (VONDSTEN.some(v => v.stijl && !b.vondsten.includes(v.id)) ? zeg(' En eentje houdt van sneeuw.', ' And one of them loves snow.') : ''), null, null)] : []),
      ...(MAKERS.length ? [...rij(MAKERS), this.leeg(`${MAKERS[0].kop}: ${zeg(`${m} van ${MAKERS.length}`, `${m} of ${MAKERS.length}`)}`, m < MAKERS.length ? MAKER.zoek : MAKER.klaar, null, null)] : [])];
  }

  // ---- wat er te zien is
  private take(b: Baan, i: number): Ding {
    const o = b.opdrachten[i], id = sleutel(b.id, i), f = this.s.album.films[id], basis = { id, stijl: f?.stijl ?? this.s.bewaard.stijl, kop: kort(o), sub: '', tekst: o.tekst, baan: b, fotos: [], klaar: false, vak: null }; if (!f) return this.zonder(b, i);
    let rollen: Rol[] | null = null; const R = () => (rollen ??= this.rollen(f, b, i)); return { ...basis, standen: () => R().map(r => ({ stijl: f.stijl, avond: f.avond, schiet: () => this.moment(r) })), speel: (dt, nieuw) => this.speelRol(R(), f, dt, nieuw) };
  }
  private rollen(f: Filmpje, b: Baan, i: number): Rol[] { const d = b.opdrachten[i].doel; return f.stukken.map(s => { const o = opStuk(s); return { o, r: new Regie(o, this.s.omgeving), op: s.op, eigen: d.wat === 'iconen', om: d.wat === 'rondje' || d.wat === 'zweef' ? vind(d.om).pos : null, wie: s.wie ?? null }; }); }
  /** Het beeld op het moment zelf: door de lens van je drone als je een pand filmde, en anders van vlak achter je toestel. */
  private moment(r: Rol): Uitsnede | undefined {
    const { beeld } = this.s; r.o.op(r.op, this.geest); if (r.eigen) { beeld.zetDrone(0, null); this.kijkMee(0); if (!r.wie) return undefined; const u = this.uitsnede(r.wie); if (!u) { const l = vind(r.wie), d = pandDoel(l.pos, l.straal, l.van); beeld.film(this.geest.pos, d.pos, beeldhoek(d, this.geest.pos.distanceTo(d.pos), VERH, beeld.cam.aspect), 0, this.s.klok()); } return u; } // viel het pand net buiten dit scherm, dan draait de camera ernaartoe
    const c = r.r.bij(r.op, 0, r.om, true); beeld.zetDrone(0, this.geest, 1.9); beeld.film(c.pos, c.naar, c.hoek * Math.max(1, Math.min(1.7, 0.85 / beeld.cam.aspect)), c.rol, this.s.klok()); return undefined; // staand is het beeld smal: dan een ruimere lens, anders is de foto vooral drone
  }
  private kijkMee(dt: number) { const { oog, beeld, bewaard } = this.s, g = this.geest; oog.pos.copy(g.pos); oog.yaw = g.yaw; oog.rol = g.rol; oog.klim = g.klim; oog.vaart = tuning.vlucht.kruis; oog.schok = 0; beeld.teken(oog, this.s.klok(), dt, bewaard.comfort); }
  /** Het pand met wat lucht eromheen. Staat het er niet goed op, dan niets. */
  private uitsnede(naam: string): Uitsnede | undefined { const l = vind(naam), d = l.pos.distanceTo(this.s.oog.pos), v = this.p.copy(l.pos).project(this.s.beeld.cam); return v.z > 1 || Math.abs(v.x) > 0.95 || Math.abs(v.y) > 0.95 ? undefined : { x: v.x / 2 + 0.5, y: 0.5 - v.y / 2, h: Math.min(1, Math.max(0.5, l.straal / d)) }; }
  private speelRol(rol: Rol[], f: Filmpje, dt: number, nieuw: boolean): boolean {
    const { beeld, bewaard } = this.s; if (nieuw) { this.rol = 0; this.tijd = 0; } else this.tijd += dt; let vers = nieuw; if (this.tijd > rol[this.rol].o.duur) { this.rol = (this.rol + 1) % rol.length; this.tijd = 0; vers = true; } const r = rol[this.rol]; beeld.zetSfeer(f.stijl, f.avond); r.o.op(this.tijd, this.geest);
    if (r.eigen) { beeld.zetDrone(0, null); this.kijkMee(dt); return vers && rol.length > 1; } const c = r.r.bij(this.tijd, dt, r.om, vers); beeld.zetDrone(0, this.geest, 1.9); beeld.film(c.pos, c.naar, c.hoek, bewaard.comfort.horizonVast ? 0 : c.rol, this.s.klok()); return false;
  }
  private tijd = 0;

  /** Een opdracht die je haalde voordat er een album was, en die niet in je beste take zit: een foto van de plek. */
  private zonder(b: Baan, i: number): Ding {
    const o = b.opdrachten[i], naam = onderwerp(o), l: Landmark | undefined = o.doel.wat === 'iconen' ? vind(o.doel.namen[0]) : LANDMARKS.find(x => x.naam === naam), m = merken(o)[0];
    const d = this.kijkje(sleutel(b.id, i), kort(o), zeg('Van deze keer is geen take bewaard. Haal de opdracht nog eens, dan speelt hier je eigen vlucht.', 'There is no take saved of this one. Complete the mission again and your own flight will play here.'), () => (l ? pandDoel(l.pos, l.straal, l.van) : m ? { pos: m.pos.clone(), straal: 5, ver: 16, rand: 4 } : this.langs(b)), this.s.bewaard.stijl); return { ...d, sub: zeg('nog zonder take', 'no take yet'), baan: b };
  }
  /** Een opdracht die overal kan: ergens halverwege de route, vooruit kijkend. */
  private langs(b: Baan): Doelwit { const g = this.s.gids(b); return { pos: g.op(g.lengte * 0.3 + 14, new Vector3()), straal: 7, ver: 14, rand: 5 }; }

  /** Een pand of een vondst, van een mooie plek gezien. Tik je hem aan, dan zweeft de camera er rustig voor heen en weer. */
  private kijkje(id: string, kop: string, tekst: string, doel: () => Doelwit, stijl: Stijl): Ding {
    const zet = (zw: number, dicht: number, ruim = 12) => { const d = doel(), P = this.plek(id, d, ruim), { beeld } = this.s, hoek = beeldhoek(d, P.pos.distanceTo(d.pos), VERH, beeld.cam.aspect); this.q.copy(P.pos).sub(d.pos); this.q.applyAxisAngle(OP, zw * P.zwaai).multiplyScalar(dicht).add(d.pos); beeld.zetDrone(0, null); beeld.film(this.q, d.pos, hoek, 0, this.s.klok()); };
    const avond = menuAvond(stijl); return { id, stijl, kop, sub: '', tekst, baan: null, fotos: [], klaar: false, vak: null, standen: () => [{ stijl, avond, schiet: () => { zet(0, 1); return undefined; } }], speel: (dt, nieuw) => { this.tijd = nieuw ? 0 : this.tijd + dt; this.s.beeld.zetSfeer(stijl, avond); zet(this.s.rustig ? 0 : Math.sin(this.tijd * 0.32), this.s.rustig ? 1 : 0.95 + 0.05 * Math.cos(this.tijd * 0.21), nieuw ? 12 : 30); return false; } };
  }
  /** Zoekt de plek één keer op, en meet hoever de camera opzij kan zonder achter een gevel te verdwijnen. Wat rijdt, vaart of glijdt kijkt hij na; pas als het verder dan `ruim` meter weg is, zoekt hij een nieuwe plek. */
  private plek(id: string, d: Doelwit, ruim: number) {
    let P = this.plekken.get(id); if (P && P.doel.distanceTo(d.pos) < ruim) return P; const { omgeving: om, beeld, bomen } = this.s, zon = beeld.u.uZon.value as Vector3; this.lijnen ??= BANEN.flatMap(b => { const g = this.s.gids(b); return Array.from({ length: Math.floor(g.lengte / 4) }, (_, i) => g.op(i * 4, new Vector3())); });
    const u = uitkijk(om, d, this.lijnen, zon, bomen), pos = u?.pos ?? d.pos.clone().add(new Vector3(d.ver * 0.6, d.ver * 0.6, d.ver * 0.6)), r = new Vector3(), w = new Vector3(); let zwaai = 0;
    for (const a of [0.05, 0.09, 0.14, 0.2, 0.26]) { const goed = [-a, a].every(h => { r.copy(pos).sub(d.pos).applyAxisAngle(OP, h).add(d.pos); if (om.afstand(r, w) < 0.6) return false; w.copy(d.pos).sub(r); const l = w.length(); return om.kijk(r, w.divideScalar(l), l) >= Math.max(l * 0.55, l - d.rand); }); if (!goed) break; zwaai = a; }
    P = { pos, doel: d.pos.clone(), zwaai }; this.plekken.set(id, P); return P;
  }

  // ---- de film
  private speel(d: Ding) {
    this.bezig = null; this.open_ = { ding: d, nieuw: true }; this.s.flits(); $('album').classList.add('film'); $('albumblad').hidden = true; $('albumfilm').hidden = false; this.s.menuknop(false); $('filmkop').textContent = d.kop; $('filmsub').textContent = d.baan ? d.baan.naam : ''; $('filmsub').hidden = !d.baan; $('filmwat').textContent = d.tekst; $('filmvlieg').hidden = !d.baan;
    const n = this.dingen.length, i = this.dingen.indexOf(d); $('filmtel').textContent = zeg(`${i + 1} van ${n}`, `${i + 1} of ${n}`); $('filmblader').hidden = n < 2; const t = $('filmtekstvak'); t.style.animation = 'none'; void t.offsetWidth; t.style.animation = ''; if (!$('albumfilm').contains(document.activeElement)) $('filmterug').focus({ preventScroll: true });
  }
  private blader(kant: number) { const n = this.dingen.length; if (this.open_ && n > 1) this.speel(this.dingen[(this.dingen.indexOf(this.open_.ding) + kant + n) % n]); }
  private dichtFilm() { const d = this.open_?.ding; this.open_ = null; this.s.beeld.zetDrone(0, null); this.s.flits(); $('album').classList.remove('film'); $('albumfilm').hidden = true; $('albumblad').hidden = false; this.s.menuknop(true); const k = d?.vak?.closest('button'); k?.scrollIntoView({ block: 'nearest' }); k?.focus({ preventScroll: true }); }

  /** Elk beeld: de film, of een foto ontwikkelen achter het papier. */
  stap(dt: number) {
    const F = this.open_; if (F) { const nieuw = F.nieuw; F.nieuw = false; F.ding.speel(dt, nieuw); return; }
    this.wacht += dt; const { beeld } = this.s; if (this.wacht < 0.25 || (this.wacht < 8 && !this.binnen)) return; if (!this.bezig) { const d = this.volgende(); if (!d) return; this.bezig = { ding: d, standen: d.standen(), i: 0, tel: 0, tijd: 0, fotos: [] }; }
    const B = this.bezig, S = B.standen[B.i], eerst = !this.gezien.has(S.stijl); B.tel++; B.tijd += dt; beeld.flits(0); beeld.zetSfeer(S.stijl, S.avond); const u = S.schiet(); if (B.tel < 3 || (B.tijd < 6 && (!beeld.compleet(S.stijl) || !this.binnen || (eerst && B.tijd < 1.4)))) return; // het eerste beeld zet alles klaar, en een andere stijl moet soms nog binnenkomen
    this.gezien.add(S.stijl); B.fotos.push(kiek($<HTMLCanvasElement>('doek'), u)); B.tel = B.tijd = 0; if (++B.i < B.standen.length) return; const D = B.ding; this.bezig = null; D.fotos = B.fotos; D.klaar = true; this.klaar.set(D.id, B.fotos); const v = dias(B.fotos, this.s.rustig); v.classList.add('vers'); D.vak?.replaceWith(v); D.vak = v;
  }
  /** De eerstvolgende foto die in beeld is of er bijna in schuift, het liefst in de stijl die er al staat: wisselen kost meer. */
  private volgende(): Ding | null {
    const L = $('albumlijst').getBoundingClientRect(), nu = this.s.beeld.stijlNu; let reserve: Ding | null = null; for (const d of this.dingen) { if (d.klaar || !d.vak) continue; const r = d.vak.getBoundingClientRect(); if (r.bottom < L.top - 60 || r.top > L.bottom + L.height * 0.8) continue; if (d.stijl === nu) return d; reserve ??= d; } return reserve;
  }
  /** Of iedereen er is, en alle zalen open zijn. */
  private get binnen() { const { beeld } = this.s; return beeld.bewoond && BANEN.every(b => beeld.gereed(b.id)); }
  /** Of er nog een foto ontwikkeld moet worden van wat je nu ziet. */
  get druk() { return !this.open_ && (!!this.bezig || !!this.volgende()); }

  /** Op het startscherm, vlak voor het gewone beeld getekend wordt: een foto voor de waaier, van een take die er nog geen heeft. Met het licht van het menu, dan hoeft er geen schaduw opnieuw. Geeft hem terug als hij klaar is. */
  voorWaaier(dt: number): { id: string; doek: HTMLCanvasElement } | null {
    const { album, beeld, bewaard } = this.s; this.wacht += dt; if (this.wacht < 2.5 || album.voor.length >= 3 || !this.binnen) return null; const k = Object.keys(album.films).filter(x => !album.voor.some(v => v.id === x)).sort((a, b) => album.films[b].nr - album.films[a].nr)[0]; if (!k) return null;
    const [id, i] = k.split('.'), b = BANEN.find(x => x.id === id), f = album.films[k]; if (!b?.opdrachten[+i]) { delete album.films[k]; return null; } if (this.bezig?.ding.id !== k) { const r = this.rollen(f, b, +i).at(-1)!; this.bezig = { ding: this.take(b, +i), standen: [{ stijl: bewaard.stijl, avond: menuAvond(bewaard.stijl), schiet: () => this.moment(r) }], i: 0, tel: 0, tijd: 0, fotos: [] }; }
    const B = this.bezig; beeld.schuif = 0; beeld.lint.toon(false); beeld.zetSfeer(B.standen[0].stijl, B.standen[0].avond); const u = B.standen[0].schiet(); if (++B.tel < 2) return null; const doek = kiek($<HTMLCanvasElement>('doek'), u); this.bezig = null; this.wacht = 1.8; beeld.zetDrone(0, null); return { id: k, doek };
  }
}
const OP = new Vector3(0, 1, 0);

/** De waaier met je laatste foto's op het startscherm. Zonder foto's liggen er lege afdrukken. */
export function waaier(e: HTMLElement, voor: Album['voor']) {
  e.replaceChildren(...[2, 1, 0].map(i => { const p = el('span', voor[i] ? 'afdruk' : 'afdruk leeg'); if (voor[i]) { const f = new Image(); f.src = voor[i].foto; f.alt = ''; p.append(f); } return p; }));
}
/** Een kleine versie van een foto, voor de waaier. */
export function klein(doek: HTMLCanvasElement): string { const d = document.createElement('canvas'); d.width = 224; d.height = 140; const c = d.getContext('2d'); if (!c) return ''; c.imageSmoothingQuality = 'high'; c.drawImage(doek, 0, 0, d.width, d.height); return d.toDataURL('image/jpeg', 0.72); }
