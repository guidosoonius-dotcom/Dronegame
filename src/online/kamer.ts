// Een race met vrienden: wie er zijn, wie er mag starten, en de gezamenlijke klok. Weet niets van het scherm.
// Wie er het langst is, leidt: die kiest de route en geeft het startsein. Gaat die weg, dan is de volgende aan de beurt.
import { BANEN, type BaanId } from '../route';
import { supabaseBus, type Bus, type MaakBus } from './bus';
import { nu as echteTijd, Verschil } from './klok';
import { Links, type Sein } from './links';
import { hex, netteNaam } from './server';
import { heet } from '../taal';

export const MAX = 8, VERSIE = 1, PLEK = 7; // PLEK: tijd, x, y, z, neus, helling, klim
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ', AFTEL = 3600, LANGZAAM = 25000; // zonder klinkers staat er nooit een woord
export const nieuweCode = () => Array.from(crypto.getRandomValues(new Uint32Array(5)), n => LETTERS[n % LETTERS.length]).join('');
export const netteCode = (c: string) => c.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);

export interface Lid { id: string; nr: number; naam: string; kleur: number; klaar: boolean; bezig: boolean; baan: BaanId; v: number }
export interface Deelnemer { id: string; naam: string; kleur: number }
/** Een afgesproken race. `op`: het startmoment op je eigen klok, zodra dat bekend is. */
export interface Plan { r: string; baan: BaanId; wie: Deelnemer[]; op: number | null }
export interface KamerOren { anders(): void; start(p: Plan): void; plek(van: string, d: ArrayLike<number>): void; stand(van: string, splits: number[], eind: number | null, uit: boolean): void; dicht(reden: 'vol'): void }
export type Weigering = 'leeg' | 'vol' | 'versie' | 'verbinding';

const isId = (x: unknown): x is string => typeof x === 'string' && /^[0-9a-f]{12}$/.test(x), isBaan = (x: unknown): x is BaanId => BANEN.some(b => b.id === x), getal = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const kleurVan = (x: unknown) => (getal(x) ? Math.min(MAX - 1, Math.max(0, Math.round(x))) : 0);
function leesLid(x: unknown): Lid | null { const l = x as Partial<Lid> | null; return l && isId(l.id) && getal(l.nr) ? { id: l.id, nr: l.nr, naam: netteNaam(l.naam) || heet('Piloot'), kleur: kleurVan(l.kleur), klaar: !!l.klaar, bezig: !!l.bezig, baan: isBaan(l.baan) ? l.baan : BANEN[0].id, v: getal(l.v) ? l.v : 0 } : null; }
const opVolgorde = (a: Lid, b: Lid) => a.nr - b.nr || (a.id < b.id ? -1 : 1);

interface Bericht { van?: unknown; r?: unknown; [k: string]: unknown }
export interface Keus { code?: string; naam: string; baan: BaanId; maakBus?: MaakBus; links?: boolean; tijd?: () => number }

export class Kamer {
  code = ''; readonly ik: Lid; plan: Plan | null = null; verbonden = true;
  private lijst: Lid[] = []; private bus!: Bus; private readonly links: Links | null; private readonly oren: KamerOren; private readonly nu: () => number;
  private verschil = new Verschil(); private leiderWas = ''; private readonly gereedVan = new Set<string>(); private klok = 0;
  private begonnen = 0; private laatsteStart = 0; private laatstePing = 0; private laatsteStand = 0; private laatsteSnel = 0; private laatsteRondom = 0; private laatsteMonster = 0; private binnen = 0; private pak: number[] = [];
  private mijn: { s: number[]; e: number | null; x: boolean } | null = null; private opLeider = 0;

  private constructor(k: Keus, oren: KamerOren) {
    this.oren = oren; this.nu = k.tijd ?? echteTijd; this.ik = { id: hex(6), nr: 0, naam: k.naam, kleur: 0, klaar: false, bezig: false, baan: k.baan, v: VERSIE };
    this.links = k.links === false ? null : new Links(this.ik.id, { sein: s => this.bus.stuur('sein', { van: this.ik.id, ...s }), vast: (van, m) => { const b = m as { s?: unknown; d?: Bericht }; if (typeof b?.s === 'string' && b.d && typeof b.d === 'object') this.hoor(b.s, { ...b.d, van }); }, snel: (van, d) => { if (this.plan) this.oren.plek(van, d); }, anders: () => this.oren.anders() });
  }

  /** Opent een nieuwe race (zonder code) of doet mee met een bestaande. Gooit een `Weigering` als dat niet kan. */
  static async open(k: Keus, oren: KamerOren): Promise<Kamer> {
    for (let i = 0; ; i++) {
      const z = new Kamer(k, oren), code = k.code ?? nieuweCode(); let eerst: Lid[] = [], open = false;
      z.bus = await (k.maakBus ?? supabaseBus)(code, z.ik.id, { leden: l => { const L = l.map(leesLid).filter(x => x !== null); if (open) z.zetLeden(L); else eerst = L; }, bericht: (s, d) => { if (open && d && typeof d === 'object') z.hoor(s, d as Bericht); }, verbonden: aan => { z.verbonden = aan; if (open) oren.anders(); } });
      const weiger = (w: Weigering) => { z.bus.sluit(); return new Error(w); };
      if (!k.code && eerst.length && i < 3) { z.bus.sluit(); continue; } // die code was al in gebruik
      for (let n = 0; k.code && !eerst.length && n < 30; n++) await new Promise(r => setTimeout(r, 100)); // de lijst met wie er is, komt soms net na je binnenkomst
      if (k.code && !eerst.length) throw weiger('leeg'); if (eerst.length >= MAX) throw weiger('vol'); if (eerst.some(l => l.v !== VERSIE)) throw weiger('versie');
      z.code = code; z.ik.nr = Math.max(0, ...eerst.map(l => l.nr)) + 1; z.ik.kleur = z.vrijeKleur(eerst); z.binnen = z.nu(); open = true; z.zetLeden(eerst); z.toon(); z.klok = setInterval(() => z.stap(), 100) as unknown as number; return z;
    }
  }
  sluit() { clearInterval(this.klok); if (this.plan && this.mijn && this.mijn.e === null) this.stand(this.mijn.s, null, true); this.links?.sluit(); this.bus.sluit(); }

  // ---- wie er zijn
  get leden(): readonly Lid[] { return this.lijst; }
  get leider(): Lid { return this.lijst[0] ?? this.ik; }
  get benLeider() { return this.leider.id === this.ik.id; }
  get baan(): BaanId { return this.leider.baan; }
  /** Zoveel anderen zijn rechtstreeks verbonden. */
  get rechtstreeks() { return this.links?.aantal ?? 0; }
  aanwezig(id: string) { return this.lijst.some(l => l.id === id) || !!this.links?.open(id); }
  private vrijeKleur(l: Lid[]) { for (let k = 0; k < MAX; k++) if (!l.some(x => x.kleur === k)) return k; return 0; }
  private toon() { this.bus.toon({ ...this.ik }); this.zetLeden(this.lijst); }
  private zetLeden(l: Lid[]) {
    const alle = [...l.filter(x => x.id !== this.ik.id), this.ik].sort(opVolgorde); if (alle.indexOf(this.ik) >= MAX) { this.sluit(); this.oren.dicht('vol'); return; } // twee tegelijk op de laatste plek: de laatste valt af
    this.lijst = alle.slice(0, MAX); const voor = this.lijst.slice(0, this.lijst.indexOf(this.ik)); if (voor.some(x => x.kleur === this.ik.kleur)) { this.ik.kleur = this.vrijeKleur(this.lijst.filter(x => x !== this.ik)); this.bus.toon({ ...this.ik }); }
    if (this.leider.id !== this.leiderWas) { this.leiderWas = this.leider.id; this.verschil = new Verschil(); this.opLeider = 0; }
    this.links?.metWie([...new Set([...this.lijst.map(x => x.id), ...(this.plan?.wie.map(x => x.id) ?? [])])].filter(id => id !== this.ik.id)); this.oren.anders();
  }

  zetKlaar(aan: boolean) { this.ik.klaar = aan; this.toon(); }
  zetBaan(b: BaanId) { if (this.benLeider) { this.ik.baan = b; this.toon(); } }
  zetNaam(n: string) { this.ik.naam = n; this.toon(); }

  // ---- berichten: rechtstreeks naar wie verbonden is, en via de bus als er iemand niet verbonden is
  private zend(soort: string, d: object, overal = false, naar?: string) {
    const doel = naar ? [naar] : (this.plan?.wie ?? this.lijst).map(x => x.id).filter(id => id !== this.ik.id); let mis = false;
    for (const id of doel) if (!this.links?.vast(id, { s: soort, d }) && this.aanwezig(id)) mis = true; if (mis || overal) this.bus.stuur(soort, { van: this.ik.id, ...(naar ? { naar } : {}), ...d });
  }
  private hoor(soort: string, d: Bericht) {
    const van = d.van; if (!isId(van) || van === this.ik.id || (d.naar !== undefined && d.naar !== this.ik.id)) return; const hier = this.nu(), P = this.plan, dezeRace = !!P && d.r === P.r, mee = dezeRace && P.wie.some(w => w.id === van);
    if (soort === 'sein') void this.links?.hoor(d as unknown as Sein);
    else if (soort === 'ping') { if (getal(d.t)) this.zend('pong', { t: d.t, u: hier }, false, van); }
    else if (soort === 'pong') { if (van === this.leider.id && getal(d.t) && getal(d.u)) this.verschil.meet(d.t, d.u, hier); }
    else if (soort === 'start') {
      if (van !== this.leider.id || dezeRace || typeof d.r !== 'string' || d.r.length > 20 || !isBaan(d.baan) || !Array.isArray(d.wie) || (P && this.mijn?.e === null && !this.mijn.x)) return;
      const wie = (d.wie as unknown[]).slice(0, MAX).map(x => x as Partial<Deelnemer>).filter(x => isId(x?.id)).map(x => ({ id: x.id!, naam: netteNaam(x.naam) || heet('Piloot'), kleur: kleurVan(x.kleur) })); if (!wie.some(w => w.id === this.ik.id)) return; this.neem({ r: d.r, baan: d.baan, wie, op: null });
    } else if (soort === 'gereed') { if (mee) { this.gereedVan.add(van); this.oren.anders(); } }
    else if (soort === 'af') { if (mee && getal(d.op) && getal(d.u)) { this.verschil.hoor(d.u, hier); const op = d.op - this.verschil.ms; if (P.op === null || hier < P.op - 300) { const eerst = P.op === null; P.op = Math.min(op, hier + 15000); if (eerst) this.oren.anders(); } } }
    else if (soort === 'plek') { if (mee && Array.isArray(d.d) && d.d.length <= PLEK * 40 && d.d.every(getal)) this.oren.plek(van, d.d); }
    else if (soort === 'stand') { if (mee && Array.isArray(d.s) && d.s.length <= 60 && d.s.every(getal)) this.oren.stand(van, d.s, getal(d.e) ? d.e : null, !!d.x); }
  }

  // ---- de race
  /** De leider zet de race klaar voor zichzelf en iedereen die klaar is. */
  start() {
    if (!this.benLeider) return; const wie = this.lijst.filter(l => l === this.ik || (l.klaar && !l.bezig)).map(({ id, naam, kleur }) => ({ id, naam, kleur }));
    this.neem({ r: hex(6), baan: this.ik.baan, wie, op: null }); this.opLeider = 1; this.stuurStart();
  }
  private stuurStart() { const { r, baan, wie } = this.plan!; this.laatsteStart = this.nu(); this.zend('start', { r, baan, wie }, true); }
  private neem(p: Plan) { this.plan = p; this.gereedVan.clear(); this.mijn = null; this.pak = []; this.begonnen = this.nu(); this.ik.klaar = false; this.ik.bezig = true; this.toon(); this.oren.start(p); }
  /** Je hangt op je plek en houdt je toestel goed vast. */
  gereed() { if (!this.plan || this.gereedVan.has(this.ik.id)) return; this.gereedVan.add(this.ik.id); this.mijn = { s: [], e: null, x: false }; this.zend('gereed', { r: this.plan.r }); }
  /** Op wie we nog wachten. */
  get nogNiet(): Deelnemer[] { return (this.plan?.wie ?? []).filter(w => !this.gereedVan.has(w.id) && this.aanwezig(w.id)); }
  /** Terug naar het wachtscherm. */
  terug() { if (this.plan && this.mijn && this.mijn.e === null) this.stand(this.mijn.s, null, true); this.plan = null; this.mijn = null; this.ik.bezig = false; this.toon(); }

  /** Je poorttijden, en je eindtijd als je er bent. `uit`: je bent gestopt. */
  stand(splits: number[], eind: number | null, uit = false) { if (!this.plan) return; this.mijn = { s: splits, e: eind, x: uit }; this.laatsteStand = this.nu(); this.zend('stand', { r: this.plan.r, s: splits.map(x => Math.round(x * 100) / 100), e: eind, x: uit }); }
  /** Je plek, zo vaak je wilt: hier wordt hij op maat verstuurd. Twintig keer per seconde rechtstreeks, en via de bus in pakketjes. */
  plek(p: readonly number[]) {
    const P = this.plan; if (!P) return; const t = this.nu(), anderen = P.wie.filter(w => w.id !== this.ik.id); if (t - this.laatsteSnel >= 48) { this.laatsteSnel = t; const d = new Float32Array(p); for (const w of anderen) this.links?.snel(w.id, d); }
    if (!anderen.some(w => !this.links?.open(w.id) && this.aanwezig(w.id))) { this.pak = []; return; }
    if (t - this.laatsteMonster >= 95) { this.laatsteMonster = t; this.pak.push(...p.map((x, i) => Math.round(x * (i === 0 ? 1000 : 100)) / (i === 0 ? 1000 : 100))); }
    const n = P.wie.length, om = Math.max(250, (n * n * 1000) / 55); if (this.pak.length && t - this.laatsteRondom >= om) { this.laatsteRondom = t; this.bus.stuur('plek', { van: this.ik.id, r: P.r, d: this.pak }); this.pak = []; } // de gratis bus mag honderd berichten per seconde bezorgen
  }

  /** Tien keer per seconde: verbindingen, klok gelijkzetten, en herhalen wat misschien niet aankwam. */
  stap() {
    const t = this.nu(), P = this.plan; this.links?.stap(performance.now());
    if (!this.benLeider) { const recht = !!this.links?.open(this.leider.id), n = this.verschil.aantal, om = recht ? (n < 8 ? 600 : 5000) : 3000; if (t - this.laatstePing > om && (recht || (t - this.binnen > 3000 && n < 3)) && !(P?.op && !recht)) { this.laatstePing = t; this.zend('ping', { t }, false, this.leider.id); } }
    if (!P) return;
    if (P.op === null || t < P.op + 1000) {
      if (t - this.laatsteStart > 1000) { this.laatsteStart = t; if (this.benLeider && this.opLeider && P.op === null) this.stuurStart(); if (this.gereedVan.has(this.ik.id) && P.op === null && !this.benLeider) this.zend('gereed', { r: P.r }); if (this.benLeider && P.op !== null) this.zend('af', { r: P.r, op: P.op, u: t }); }
      if (this.benLeider && P.op === null && this.gereedVan.size && (!this.nogNiet.length || t - this.begonnen > LANGZAAM)) { P.op = t + AFTEL; this.laatsteStart = t; this.zend('af', { r: P.r, op: P.op, u: t }, true); this.oren.anders(); }
    } else if (this.mijn && t - this.laatsteStand > (this.rechtstreeks < P.wie.length - 1 ? 7000 : 2500) && (this.mijn.e !== null || this.mijn.s.length) && t - this.begonnen < 400000) this.stand(this.mijn.s, this.mijn.e, this.mijn.x);
  }
}
