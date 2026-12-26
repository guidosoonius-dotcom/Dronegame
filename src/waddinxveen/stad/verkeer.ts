// Het verkeer in Waddinxveen: auto's, een trekker en fietsers door elkaar. Ze houden afstand, stoppen voor rood, voor de slagbomen en voor de trein, en op de smalle Brugweg blijft een auto achter een fietser hangen tot er van de andere kant niemand komt.
// Gaat de hefbrug open, dan krijgt eerst iedereen die er nog op staat groen; pas als het val leeg is mag het omhoog. Zuivere rekenkunde, los van three.js.
import { HALF, kans, maakWagen, op, SOORT, TIK, zet, type Baan, type Wagen } from '../../stad/rijden';
import { STELLEN } from './fietsers';
import { HEF } from './hef';
import { BANEN, BLOKKEN, FIETSBANEN, FIETSHALTES, HALTES, KRUIS, MET, OVER, RAND, RICHTINGEN, VOORRANG, type Halte } from './kruisen';
import { OVERWEG } from './trein';

/** Hoeveel er rijden, per rondje. Het laatste is de trekker. */
const AANTAL = [13, 24, 11, 13, 7, 9, 8, 1];
/** `opzij`: zoveel meter links van zijn lijn, om in te halen; `wil`: waar hij heen wil. */
export interface Rijder { w: Wagen; b: Baan; lijn: number; s: number; v: number; a: number; half: number; hard: number; halte: Halte[]; opzij: number; zijv: number; wil: number }
/** Hier wordt de Brugweg smal: ten oosten ervan delen auto's en fietsers dezelfde meters. */
const SMAL = 366;
/** Een stel fietsers. `s` is de eerste, `ruim` hoeveel ruimte ze graag voor zich hebben, `rust` 1 als ze stilstaan, `rijen` per rij van twee waar ze zijn: oost, zuid en draai. */
export interface Fiets { b: Baan; lijn: number; s: number; v: number; hard: number; lang: number; breed: boolean; halte: Halte[]; ruim: number; rust: number; x: number; z: number; w: number; rijen: Float32Array }

const rond = (d: number, l: number) => ((d % l) + l) % l, klem = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

/** De verkeersregeling: drie blokken die elkaar afwisselen. `kleur` per richting: 0 rood, 1 oranje, 2 groen. */
export class Regeling {
  readonly kleur = new Uint8Array(RICHTINGEN); readonly sinds = new Float32Array(RICHTINGEN).fill(9); blok = 0; private loopt = 0;
  /** `dicht`: er mag niemand meer de brug op. `vol`: er staat er nog een op, dus de afrit krijgt voorrang. `bezig`: per richting of er nog iemand op het kruispunt rijdt. */
  tik(dicht: boolean, vol: boolean, bezig: boolean[]) {
    const K = this.kleur, eigen = BLOKKEN[this.blok].wie; if (eigen.some(i => i !== 2 && K[i] === 2)) this.loopt += TIK; const nood = dicht && vol;
    if (nood ? this.blok !== 1 : this.loopt > BLOKKEN[this.blok].duur) { this.blok = nood ? 1 : (this.blok + 1) % 3; if (dicht && !vol && this.blok === 1) this.blok = 2; this.loopt = 0; }
    const nu = BLOKKEN[this.blok].wie; for (let i = 0; i < RICHTINGEN; i++) {
      const mag = nu.includes(i) && !(dicht && (i === 2 || i === 4 || i === 7)) && !(i > 5 && this.loopt > 5.5), geel = i > 5 ? 2 : 3; this.sinds[i] += TIK;
      if (K[i] === 2 && !mag) { K[i] = 1; this.sinds[i] = 0; } else if (K[i] === 1 && this.sinds[i] > geel) { K[i] = 0; this.sinds[i] = 0; } else if (K[i] === 0 && mag && this.sinds[i] > 1 && MET[i].every(j => K[j] === 0 && this.sinds[j] > 1.2 && !bezig[j])) { K[i] = 2; this.sinds[i] = 0; }
    }
  }
  rest(i: number) { return this.kleur[i] === 1 ? 3 - this.sinds[i] : 9; }
}

export class Verkeer {
  readonly wagens: Wagen[] = []; readonly rijders: Rijder[] = []; readonly fietsen: Fiets[] = []; readonly regeling = new Regeling(); klok = 0; private rest = 0; private laatst = 0; private vol = false;
  /** `staat` zijn de geparkeerde auto's. */
  constructor(staat: Wagen[]) {
    AANTAL.forEach((aantal, lijn) => { const b = BANEN[lijn];
      for (let i = 0, n = 0; n < aantal && i < 400; i++) {
        const nr = 40 + lijn * 300 + i, s = (((i * 0.61803 + lijn * 0.21) * b.lang) % b.lang), x = op(b, b.x, s), z = op(b, b.z, s); if (this.rijders.some(r => Math.hypot(op(r.b, r.b.x, r.s) - x, op(r.b, r.b.z, r.s) - z) < 18) || HALTES[lijn].some(h => h.soort === 'sein' && rond(s + 6 - h.s, b.lang) < KRUIS[h.nr] + 12)) continue; // niemand begint midden op het kruispunt
        const w = maakWagen(lijn === 1 && n % 9 === 4 ? SOORT.lijnbus : kans(nr, 3) < 0.15 ? SOORT.bestel : 0, nr, { lampen: true }), trekker = lijn === 7; if (!trekker) this.wagens.push(w);
        this.rijders.push({ w, b, lijn, s, v: 6, a: 0, half: trekker ? 2.45 : HALF[w.soort], hard: trekker ? 0.72 : 0.86 + 0.18 * kans(nr, 11), halte: HALTES[lijn], opzij: 0, zijv: 0, wil: 0 }); n++;
      } });
    this.fietsen = STELLEN.map((t, i) => ({ b: FIETSBANEN[t.lijn], lijn: t.lijn, s: t.s, v: 4.4, hard: 4.3 + 0.5 * kans(i, 21), lang: t.lang, breed: t.breed, halte: FIETSHALTES[t.lijn], ruim: FIETSBANEN[t.lijn].lang / STELLEN.filter(u => u.lijn === t.lijn).length - t.lang, rust: 0, x: 0, z: 0, w: 0, rijen: new Float32Array(3 * Math.max(1, Math.round((t.lang - 1.8) / 2.35 + 1))) }));
    this.wagens.push(...staat); for (let i = 0; i < 700; i++) this.tik(); this.zetNeer(0);
  }

  /** Is het vrij op de punten waar je voorrang moet geven? */
  private vrij(nr: number) { return VOORRANG[nr].every(l => { const L = (l.fiets ? FIETSBANEN : BANEN)[l.baan].lang, bezet = (s: number, half: number) => { const d = rond(l.s - s, L); return d < l.voor + half || d > L - l.na - half; }; return l.fiets ? !this.fietsen.some(f => f.lijn === l.baan && bezet(f.s - f.lang / 2 + 0.9, f.lang / 2)) : !this.rijders.some(r => r.lijn === l.baan && bezet(r.s, r.half) && (r.v > 0.3 || rond(l.s - r.s, L) < 14 || rond(r.s - l.s, L) < 14)); }); }
  /** Wat er bij een stopstreep brandt: 0 rood, 1 oranje, 2 groen, en hoe lang nog. */
  private licht(h: Halte): { kleur: number; rest: number } {
    if (h.soort === 'sein') return { kleur: this.regeling.kleur[h.nr], rest: this.regeling.rest(h.nr) };
    if (h.soort === 'overweg') return { kleur: OVERWEG.rood ? 0 : 2, rest: 9 }; if (h.soort === 'voorrang') return { kleur: this.vrij(h.nr) ? 2 : 0, rest: 9 };
    return { kleur: HEF.fase !== 'dicht' || HEF.voor || (h.nr === 0 && this.opDek > 2 && this.regeling.kleur[3] !== 2) ? 0 : 2, rest: 9 }; // staan er al drie op de brug te wachten, dan blijf je ervoor staan
  }
  /** Zoveel auto's staan er tussen de westelijke slagboom en het stoplicht aan de oostkant. */
  private opDek = 0;
  /** Per richting: rijdt er nog iemand op het kruispunt? */
  private readonly bezig: boolean[] = Array(RICHTINGEN).fill(false);

  private tik() {
    this.klok += TIK; this.brug(); this.regeling.tik(HEF.fase !== 'dicht' || HEF.voor, this.vol, this.bezig); this.fietstik(); this.autotik();
  }

  /** Kijkt wie er tussen de slagbomen is: welke bomen er nog niet dicht kunnen, en of het val leeg is. */
  private brug() {
    const onder = HEF.onder; onder.fill(false); let bezet = false, dek = 0, vol = false;
    const kijk = (s: number, voor: number, achter: number, L: number, lijst: (typeof OVER.auto)[number], auto: boolean) => lijst?.forEach((o, i) => { const d = rond(s + voor - o.lijn, L), tot = (e: number) => d > 0.25 && d < rond(e - o.lijn, L) + voor + achter && d < 200; if (tot(o.na)) onder[o.in_] = true; if (tot(o.weg)) { onder[o.uit] = true; if (!i) { if (auto) dek++; vol = true; } } if (tot(o.val)) bezet = true; });
    for (const r of this.rijders) kijk(rond(r.s, r.b.lang), r.half, r.half, r.b.lang, OVER.auto[r.lijn], true); for (const f of this.fietsen) kijk(rond(f.s, f.b.lang), 0.9, f.lang - 0.9, f.b.lang, OVER.fiets[f.lijn], false); HEF.bezet = bezet; this.opDek = dek; this.vol = vol;
    this.bezig.fill(false); const over = (halte: Halte[], voor: number, lang: number, L: number) => { for (const h of halte) if (h.soort === 'sein') { const d = rond(voor - h.s, L); if (d > 0.3 && d < KRUIS[h.nr] + lang) this.bezig[h.nr] = true; } }; for (const r of this.rijders) over(r.halte, r.s + r.half, r.half * 2, r.b.lang); for (const f of this.fietsen) over(f.halte, f.s + 0.9, f.lang, f.b.lang);
  }

  private fietstik() {
    const F = this.fietsen, haast = HEF.fase !== 'dicht';
    for (const f of F) { const { b, rijen: q } = f; for (let k = 0; k < q.length; k += 3) { const s = f.s - (k / 3) * 2.35, x0 = op(b, b.x, s - 0.9), z0 = op(b, b.z, s - 0.9), x1 = op(b, b.x, s + 0.9), z1 = op(b, b.z, s + 0.9); q[k] = (x0 + x1) / 2; q[k + 1] = (z0 + z1) / 2; q[k + 2] = Math.atan2(x1 - x0, z1 - z0); } f.x = q[0]; f.z = q[1]; f.w = q[2]; }
    F.forEach((f, i) => {
      const L = f.b.lang, volgt = F[i + 1]?.lijn === f.lijn ? F[i + 1] : F.find(q => q.lijn === f.lijn)!; let gat = rond(volgt.s - volgt.lang + 0.9 - f.s - 0.9, L), dv = f.v - volgt.v; if (volgt === f) gat = 1e3;
      let hard = f.hard * (1 + 0.16 * klem((gat - f.ruim) / 22, -1, 1)), trek = 1; if (haast && f.lijn === 0) for (const o of OVER.fiets[0]!) { const d = rond(f.s + 0.9 - o.lijn, L); if (d > 0.2 && d < rond(o.weg - o.lijn, L) + f.lang) { hard = 6.8; trek = 1.8; } } // de bel gaat: even doortrappen
      for (const h of f.halte) { const d = rond(h.s - f.s - 1.2, L); if (d > 32 || d >= gat) continue; const { kleur } = this.licht(h); if (kleur === 2 || d < (f.v * f.v) / 5) continue; gat = d + 0.6; dv = f.v; }
      if (!f.lijn && f.x > 345 && f.x < SMAL && Math.sin(f.w) > 0.8) for (const r of this.rijders) if (r.lijn < 4 && r.w.x + r.half >= SMAL && r.w.x - r.half < SMAL + 4 && Math.sin(r.w.w) > 0.8 && r.w.x + r.half > f.x + 0.9 && SMAL - 1 - f.x < gat) { gat = Math.max(0.2, SMAL - 1 - f.x); dv = f.v; } // tenzij er al een auto tussen zit
      if (!f.lijn && f.x > SMAL) { const hs = Math.sin(f.w), hc = Math.cos(f.w); for (const r of this.rijders) { const dx = r.w.x - f.x, dz = r.w.z - f.z; if (dx * dx + dz * dz > 500 || Math.cos(r.w.w - f.w) < 0.5) continue; if (r.opzij > 0.35 && dx * hs + dz * hc + r.half > 3) hard = Math.min(hard, Math.max(r.v < 1.5 ? 0.05 : 2, r.v - 0.9)); const l = dx * hs + dz * hc - r.half - 0.9; if (l < -1.5 || l > gat || Math.abs(dx * hc - dz * hs - (f.breed ? 0.36 : 0)) > (f.breed ? 1.6 : 1.24)) continue; gat = Math.max(0.2, l); dv = f.v - r.v; } } // op het smalle stuk kom je niet langs een auto die stilstaat
      const doel = Math.min(hard, op(f.b, f.b.mag, f.s + 1.2)), wens = 0.9 + f.v * 0.8 + (f.v * dv) / 2.8, a = trek * (1 - (f.v / Math.max(doel, 0.5)) ** 4 - (Math.max(wens, 0.8) / Math.max(gat, 0.25)) ** 2); f.v = Math.max(0, f.v + klem(a, -3.4, 1.8) * TIK); f.s += f.v * TIK; f.rust += klem((f.v < 0.35 ? 1 : 0) - f.rust, -TIK * 3.2, TIK * 2.4);
    });
  }

  private autotik() {
    const S = this.rijders; for (const r of S) this.plaats(r, 0);
    for (const r of S) {
      const { b, half } = r, T = r.v, doel = op(b, b.mag, r.s + half) * r.hard, hs = Math.sin(r.w.w), hc = Math.cos(r.w.w), smal = r.w.x > SMAL && (r.lijn === 0 || r.lijn === 3 || r.lijn === 7); let gat = 1e3, dv = 0, tegen = 1e3, tegenv = 0;
      for (const o of S) {
        if (o === r) continue; const dx = o.w.x - r.w.x, dz = o.w.z - r.w.z, d2 = dx * dx + dz * dz; if (d2 > 22500) continue; const c = Math.cos(o.w.w - r.w.w); if (c < -0.2) { if (smal && c < -0.6) { const l = dx * hs + dz * hc; if (l > -half - o.half) { const m = l - half - o.half; if (m < tegen) { tegen = m; tegenv = o.v; } if (o.opzij > 0.35 && m < 40 && m - 4 < gat) { gat = Math.max(0.3, m - 4); dv = T + o.v * 0.5; } } } // haalt er een tegenligger in, dan geef je hem de ruimte
         continue; } if (d2 > 2500) continue;
        for (let m = 3; m < 46; m += 4) { const px = op(b, b.x, r.s + m) - o.w.x, pz = op(b, b.z, r.s + m) - o.w.z, hx = Math.sin(o.w.w), hz = Math.cos(o.w.w), langs = px * hx + pz * hz, zij = Math.abs(px * hz - pz * hx) - (o.opzij || r.opzij ? 1 : 0); if (zij > 1.9 || Math.abs(langs) > o.half + 2) continue; const g = m - langs - half - o.half; if (g < gat && g > -3) { gat = g; dv = T - o.v * Math.max(0, c); } break; }
      }
      // fietsers: op de Brugweg blijf je erachter of haal je in, op het kruispunt laat je ze voorgaan
      r.wil = 0; if (smal && r.lijn !== 7) {
        let stel = 1e3, elk = 1e3; const voor = this.fietsen.flatMap(f => { if (f.lijn) return []; const c = Math.cos(f.w - r.w.w), dx = f.x - r.w.x, dz = f.z - r.w.z, l = dx * hs + dz * hc; if (Math.abs(dx * hc - dz * hs) > 9) return []; if (c < 0.3) { const m = l - half - 0.9; if (m > -half * 2 - f.lang) { elk = Math.min(elk, m); if (f.breed) stel = Math.min(stel, m); } return []; } // `elk` en `stel`: hoe ver de eerste fietser is die van de andere kant komt, en het eerste tweetal naast elkaar
        const van = l - f.lang + 0.9 - half, tot = l + 0.9 + half; return tot < (r.opzij > 0.45 ? -2.4 : 1.5) || van > 60 ? [] : [{ f, van, tot }]; }).sort((p, q) => p.van - q.van), e = voor[0];
        if (e && e.van < 42) {
          let eind = e.tot, kan = true, traag = e.f.v, zij = 0; for (const p of voor) { if (p.van > eind + 9) break; eind = Math.max(eind, p.tot); traag = Math.min(traag, p.f.v); zij = Math.max(zij, p.f.breed ? 1.75 : 1.2); if (p.f.lang > 4.5) kan = false; }
          const tijd = (m: number) => Math.max(0, m + 2) / Math.max(1.8, Math.max(T, 6.5) - traag), bezig = r.opzij > 0.45, naast = e.van < 0.4, recht = r.w.x > 376 && r.w.x < 900 && b.mag[Math.floor(rond(r.s, b.lang) / b.stap) % b.n] > 6;
          const ruim = kan && recht && tegen > tijd(eind) * (doel + 8.7) + (bezig ? 0 : 16) && (zij > 1.4 ? elk : stel) > tijd(eind) * (doel + 5) + (bezig ? 0 : 5) && gat > eind + 5 + 1.15 * Math.max(0, T - dv) && (bezig || gat > 45 || T - dv > 3), door = bezig && naast; // wie er al naast rijdt maakt het af: de tegenligger wacht wel even
          if (door || (ruim && (T > 2 || e.van > 1))) r.wil = zij;
          if (bezig && tegen - 3 < gat) { gat = Math.max(0.3, tegen - 3); dv = T + tegenv * 0.5; } if (naast && !bezig) { gat = Math.min(gat, 0.7); dv = 1; } // samen op dezelfde meters? Dan laat de auto zich terugzakken
          if (r.opzij < (r.wil ? r.wil * 0.9 : 9) && !naast && e.van + 0.3 < gat) { gat = Math.max(0.3, e.van + 0.3); dv = T - e.f.v; }
        }
      } else if ((r.w.x > 214 && r.w.x < 372 && Math.abs(r.w.z + 166) < 26) || smal) for (const f of this.fietsen) for (let k = 0; k < f.rijen.length; k += 3) {
        const fx = f.rijen[k], fz = f.rijen[k + 1], fw = f.rijen[k + 2], dx = fx - r.w.x, dz = fz - r.w.z; if (dx * dx + dz * dz > 700) continue; const c = Math.cos(fw - r.w.w); if (c < -0.5) continue; const ex = Math.sin(fw), ez = Math.cos(fw);
        for (let m = half + 0.5; m < 27; m += 1.6) { const px = op(b, b.x, r.s + m) - fx, pz = op(b, b.z, r.s + m) - fz, langs = px * ex + pz * ez, zij = px * ez - pz * ex - (f.breed ? 0.36 : 0); if (Math.abs(zij) > (f.breed ? 1.55 : 1.2) || Math.abs(langs) > 1.9) continue; const g = m - half - (c > 0.6 ? 1.2 : 2.6); if (g < gat) { gat = Math.max(0.3, g); dv = T - f.v * Math.max(0, c); } break; }
      }
      if (r.w.x > 318 && r.w.x + half < SMAL && hs > 0.8 && r.lijn < 4) { const D = SMAL - r.w.x - half, tc = D / Math.max(T, 3); for (const f of this.fietsen) { const d = SMAL - f.x; if (f.lijn || d < -f.lang || d > 60 || Math.sin(f.w) < 0.8 || d / Math.max(f.v, 1.5) > tc + 1.6 || D + 0.8 > gat) continue; gat = D + 0.8; dv = T - f.v; } } // onder aan de helling ritsen: wie fietst gaat voor
      const traag = T - dv < 2.5; // is er achter het kruispunt geen plaats, dan wacht je ervoor
      for (const h of r.halte) { const d = rond(h.s - r.s - half - 0.6, b.lang); if (d > 60 || d >= gat) continue; let { kleur, rest } = this.licht(h); if (kleur === 2 && h.soort === 'sein' && traag && gat < d + KRUIS[h.nr] + half * 2 + 2) kleur = 0; if (kleur === 2 || d < (T * T) / 6.4 || (kleur === 1 && d < T * rest * 0.85)) continue; gat = d + 1.9; dv = T; }
      const wens = 2 + T * 1.15 + (T * dv) / 4.4, a = 1.9 * (1 - (T / Math.max(doel, 0.5)) ** 4 - (Math.max(wens, 1.6) / Math.max(gat, 0.3)) ** 2); r.a = klem(a, -6, r.lijn === 7 ? 1 : 1.9); r.v = Math.max(0, T + r.a * TIK); r.s += r.v * TIK; r.zijv = klem((r.wil - r.opzij) * 2, -0.95, 1.1) * Math.min(1, r.v / 4); r.opzij += r.zijv * TIK; if (Math.abs(r.opzij) < 0.004 && !r.wil) r.opzij = r.zijv = 0;
    }
  }

  /** Zet een wagen op zijn plek, `t` seconden na de laatste tel. */
  private plaats(r: Rijder, t: number) {
    const { w, b } = r; zet(w, b, r.s + r.v * t); if (r.opzij || r.zijv) { const o = r.opzij + r.zijv * t; w.x += Math.cos(w.w) * o; w.z -= Math.sin(w.w) * o; w.w += Math.atan2(r.zijv, Math.max(r.v, 1.5)); }
  }
  private zetNeer(t: number) {
    for (const r of this.rijders) { this.plaats(r, t); const { w } = r; w.weg = r.s + r.v * t; w.vaart = r.v; w.rem = r.a < -0.5 || r.v < 0.15 ? 1 : 0; w.knipper = r.zijv > 0.4 ? 1 : r.zijv < -0.4 ? -1 : Math.abs(w.stuur) > 0.09 ? Math.sign(w.stuur) : 0; if (Math.max(Math.abs(w.x), Math.abs(w.z)) > RAND) w.h = -60; }
  }
  /** Waar een stel fietsers nu is, in meters op zijn rondje. */
  fiets(i: number) { const f = this.fietsen[i]; return f.s + f.v * this.rest; }
  /** Zet de klok op `tijd`. Loopt die terug of springt hij, dan gaat het verkeer gewoon door. */
  stap(tijd: number) { const dt = tijd - this.laatst; this.laatst = tijd; if (dt > 0 && dt < 60) { this.rest = Math.min(this.rest + dt, 0.3); while (this.rest >= TIK) { this.rest -= TIK; this.tik(); } } this.zetNeer(this.rest); }
}
