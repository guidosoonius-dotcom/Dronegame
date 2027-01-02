// De drie opdrachten van een route: iconen filmen, precies vliegen en een filmshot. Zuivere logica, zonder browser.
// De stand is een gewoon object, zodat terugspoelen na een crash ook de voortgang terugzet.
import { Vector3 } from 'three';
import type { Toestand } from '../sim/vlucht';
import { heet, zeg } from '../taal';
import { vind } from './panden';

type Plek = readonly [number, number]; // oost, noord
/** `top`: tot welke hoogte je er nog in vliegt (gewoon 9 meter), `laag`: vanaf welke hoogte; `half`: een smalle doorgang, het telt als je halverwege zo dicht bij het midden zit (in meters); `bord`: hoe hoog het bordje bij het begin hangt. */
export interface Steeg { naam: string; a: Plek; b: Plek; top?: number; laag?: number; half?: number; bord?: number; hoe?: 'onder' | 'over' } // `hoe`: je vliegt er niet door, maar onder of over
export type Doel =
  | { wat: 'iconen'; namen: string[] }
  | { wat: 'rakel'; meters: number; binnen: number }
  | { wat: 'stegen'; stegen: Steeg[]; nodig?: number } // `nodig`: zoveel ervan is genoeg; gewoon moet je ze allemaal
  | { wat: 'onder'; plek: string; hoog: number; meters: number; vakken: { a: Plek; b: Plek; diep: number }[] }
  | { wat: 'rondje'; om: string; x: number; z: number; straal: number }
  | { wat: 'onthulling'; steeg: Steeg; toon: string; sec: number; ver?: number } // `ver`: ook in beeld als het verder weg is dan gewoonlijk
  | { wat: 'kraan'; toon: string; van: number; tot: number; sec: number; ver?: number; bij?: Plek } // `bij`: waar het bordje hangt als het pand zelf ver weg staat
  | { wat: 'sprint'; meters: number; snel: number; hoog: number; langs: Plek[][]; breed: number } // aan één stuk hard en laag langs een van de lijnen
  | { wat: 'volg'; toon: string; meters: number; hoog: number; ver: number; langs: Plek[]; breed: number } // aan één stuk laag langs de lijn, met iets hoogs in de verte in beeld
  | { wat: 'zweef'; om: string; x: number; z: number; straal: number; laag: number; traag: number; sec: number } // langzaam langs een toren
  | { wat: 'duik'; toon: string; van: number; tot: number; sec: number; bij?: Plek };
export type Soort = 'iconen' | 'precies' | 'film';
/** `merk`: wat er op het bordje in de lucht staat, als dat anders is dan gewoonlijk; `hoog`: hoe hoog dat bordje hangt; `kort`: de naam onder de foto van het moment. */
export interface Opdracht { soort: Soort; tekst: string; doel: Doel; merk?: string | string[]; hoog?: number; kort?: string }
export const SOORTNAAM: Record<Soort, string> = { iconen: zeg('Iconen filmen', 'Film the landmarks'), precies: zeg('Precies vliegen', 'Fly precisely'), film: zeg('Filmshot', 'Film shot') };

/** `deel` loopt van 0 tot 1; `h` zijn hulpwaarden per soort. */
export interface OpStand { deel: number; klaar: boolean; h: number[] }
export const nieuweStand = (): OpStand => ({ deel: 0, klaar: false, h: [] });

export interface Kijk {
  t: Toestand; tijd: number; weg: number; // `weg` is het stuk dat sinds de vorige keer is gevlogen
  gefilmd: (naam: string) => boolean; inBeeld: (naam: string, ver?: number) => boolean;
}

/** Langs (0 tot 1) en opzij van de lijn a-b, in meters. */
const langs = (x: number, y: number, a: Plek, b: Plek) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l; return { u: ((x - a[0]) * tx + (y - a[1]) * ty) / l, zij: (x - a[0]) * ty - (y - a[1]) * tx, l }; };
const inSteeg = (k: Kijk, s: Steeg) => { const p = langs(k.t.pos.x, -k.t.pos.z, s.a, s.b); return k.t.pos.y < (s.top ?? 9) && Math.abs(p.zij) < 3.4 && p.u > -0.04 && p.u < 1.04 ? p.u : null; };

/** Hoe ver je naast een lijn bent, in meters. */
export const langsLijn = (x: number, y: number, lijn: readonly Plek[]) => { let d = 1e9; for (let i = 1; i < lijn.length; i++) { const p = langs(x, y, lijn[i - 1], lijn[i]), u = Math.min(1, Math.max(0, p.u)); d = Math.min(d, Math.hypot(p.zij, (p.u - u) * p.l)); } return d; };
const EVEN = 0.9; // zo lang mag het even misgaan zonder dat je opnieuw moet beginnen

/** Eén stap. Geeft een korte melding als er een deel van de opdracht af is; bij de laatste staat `klaar` op waar. */
export function stapOpdracht(o: Opdracht, s: OpStand, k: Kijk): string | null {
  if (s.klaar) return null; const d = o.doel, h = s.h, af = (tekst: string) => { s.klaar = true; s.deel = 1; return tekst; };
  switch (d.wat) {
    case 'iconen': { const n = d.namen.filter(k.gefilmd).length, voor = h[0] ?? 0; h[0] = n; s.deel = n / d.namen.length; if (n === d.namen.length) return af(''); return n > voor ? zeg(`${n} van ${d.namen.length} iconen`, `${n} of ${d.namen.length} landmarks`) : null; }
    case 'rakel': { if (k.t.dichtst < d.binnen) h[0] = (h[0] ?? 0) + k.weg; s.deel = Math.min(1, (h[0] ?? 0) / d.meters); return s.deel >= 1 ? af('') : null; }
    case 'stegen': { // per steeg: van welk uiteinde kwam je, en hoe ver ben je
      let uit: string | null = null, klaar = 0; const nodig = d.nodig ?? d.stegen.length;
      d.stegen.forEach((st, i) => {
        const j = i * 2, af1 = () => { h[j] = 9; klaar++; uit = `${heet(st.naam)}, ${klaar} ${zeg('van', 'of')} ${nodig}`; }; if (h[j] === 9) { klaar++; return; }
        if (st.half) { // zo kort dat je er in één stap doorheen kunt zijn: kijk waar je het midden kruist, h[j] is waar je net was (plus 100)
          const p = langs(k.t.pos.x, -k.t.pos.z, st.a, st.b), u0 = h[j] - 100, zij = h[j + 1], f = (0.5 - u0) / (p.u - u0), ver = Math.abs(p.u - u0) * p.l; if (h[j] && f > 0 && f <= 1 && ver < 4 && Math.abs(zij + (p.zij - zij) * f) < st.half && k.t.pos.y < (st.top ?? 9) && k.t.pos.y > (st.laag ?? -9)) return af1(); h[j] = p.u + 100; h[j + 1] = p.zij; return;
        }
        const u = inSteeg(k, st); if (u === null) { h[j] = 0; return; }
        if (!h[j]) { if (u < 0.3) { h[j] = 1; h[j + 1] = u; } else if (u > 0.7) { h[j] = -1; h[j + 1] = 1 - u; } return; } // alleen wie vooraan begint telt
        h[j + 1] = h[j] > 0 ? u : 1 - u; if (h[j + 1] > 0.88) af1();
      });
      s.deel = Math.min(1, klaar / nodig); return klaar >= nodig ? af('') : uit;
    }
    case 'onder': { const v = d.vakken.some(v => { const p = langs(k.t.pos.x, -k.t.pos.z, v.a, v.b); return p.u > 0 && p.u < 1 && p.zij < 0 && p.zij > -v.diep; }); h[0] = v && k.t.pos.y < d.hoog ? (h[0] ?? 0) + k.weg : 0; s.deel = Math.min(1, h[0] / d.meters); return s.deel >= 1 ? af('') : null; }
    case 'rondje': {
      const x = k.t.pos.x - d.x, z = k.t.pos.z - d.z, hoek = Math.atan2(z, x); if (Math.hypot(x, z) > d.straal) { h[0] = 0; h[1] = NaN; s.deel = 0; return null; }
      if (Number.isFinite(h[1])) h[0] += Math.atan2(Math.sin(hoek - h[1]), Math.cos(hoek - h[1])); else h[0] = 0; h[1] = hoek; s.deel = Math.min(1, Math.abs(h[0]) / (Math.PI * 1.95)); return s.deel >= 1 ? af('') : null;
    }
    case 'onthulling': { // eerst echt in de steeg geweest, dan binnen een paar tellen het pand in beeld
      if (inSteeg(k, d.steeg) !== null) { h[0] = (h[0] ?? 0) + k.weg; h[1] = k.tijd; s.deel = Math.min(0.5, h[0] / 24); return null; }
      if ((h[0] ?? 0) < 12) { h[0] = 0; s.deel = 0; return null; } if (k.tijd - h[1] > d.sec) { h[0] = 0; s.deel = 0; return null; } return k.inBeeld(d.toon, d.ver) ? af('') : null;
    }
    case 'kraan': {
      const y = k.t.pos.y; if (y < d.van) { h[0] = k.tijd; s.deel = 0; return null; } if (h[0] === undefined || k.tijd - h[0] > d.sec) { s.deel = 0; return null; }
      s.deel = Math.min(0.96, (y - d.van) / (d.tot - d.van)); return y > d.tot && k.inBeeld(d.toon, d.ver) ? af('') : null;
    }
    case 'sprint': case 'volg': case 'zweef': { // aan één stuk volhouden: h[0] is hoe ver je bent, h[1] wanneer het voor het laatst goed ging
      const { x, y, z } = k.t.pos, snel = k.t.vel.length(), goed = d.wat === 'sprint' ? snel >= d.snel && y < d.hoog && d.langs.some(l => langsLijn(x, -z, l) < d.breed) : d.wat === 'volg' ? y < d.hoog && langsLijn(x, -z, d.langs) < d.breed && k.inBeeld(d.toon, d.ver) : snel < d.traag && y > d.laag && Math.hypot(x - d.x, z - d.z) < d.straal;
      const stuk = d.wat === 'zweef' ? k.tijd - (h[2] ?? k.tijd) : k.weg; h[2] = k.tijd; if (goed) { h[0] = (h[0] ?? 0) + stuk; h[1] = k.tijd; } else if (k.tijd - (h[1] ?? -9) > EVEN) h[0] = 0;
      s.deel = Math.min(1, (h[0] ?? 0) / (d.wat === 'zweef' ? d.sec : d.meters)); return s.deel >= 1 ? af('') : null;
    }
    case 'duik': {
      const y = k.t.pos.y; if (y > d.van) { h[0] = k.tijd; s.deel = 0; return null; } if (h[0] === undefined || k.tijd - h[0] > d.sec) { s.deel = 0; return null; }
      s.deel = Math.min(0.96, (d.van - y) / (d.van - d.tot)); return y < d.tot && k.inBeeld(d.toon) ? af('') : null;
    }
  }
}

/** Een plek die bij een opdracht hoort: als bordje in de lucht zolang hij open staat, en als bijschrift op de kaart van de route. */
export interface Merk { naam: string; tekst: string; pos: Vector3; ver: number; open: boolean }
export function merken(o: Opdracht, s: OpStand = nieuweStand(), gefilmd: (naam: string) => boolean = () => false): Merk[] {
  const d = o.doel, open = !s.klaar, merk = (gewoon: string, i = 0) => (Array.isArray(o.merk) ? o.merk[i] : o.merk) ?? gewoon, H = o.hoog, boven = (naam: string, hoog: number) => { const l = vind(naam); return l.pos.clone().setY(l.pos.y + hoog); };
  switch (d.wat) {
    case 'iconen': return d.namen.map(naam => ({ naam, tekst: heet(naam), pos: boven(naam, vind(naam).straal * 0.5), ver: 95 + vind(naam).straal, open: open && !gefilmd(naam) }));
    case 'stegen': return d.stegen.map((x, i) => ({ naam: x.naam, tekst: heet(x.naam), pos: new Vector3(x.a[0], x.bord ?? H ?? 5.2, -x.a[1]), ver: 45, open: open && s.h[i * 2] !== 9 }));
    case 'onder': { const v = d.vakken[1]; return [{ naam: d.plek, tekst: merk(zeg('Onder dit dak door', 'Fly under this roof')), pos: new Vector3(v.b[0], H ?? 4.4, -v.b[1]), ver: 60, open }]; }
    case 'rondje': return [{ naam: d.om, tekst: merk(zeg('Rondje om de toren', 'Circle the tower')), pos: new Vector3(d.x, H ?? 48, d.z), ver: 90, open }];
    case 'kraan': return [{ naam: d.toon, tekst: merk(zeg(`Stijg op bij de ${d.toon}`, `Climb by the ${heet(d.toon)}`)), pos: d.bij ? new Vector3(d.bij[0], H ?? 9, -d.bij[1]) : H ? vind(d.toon).pos.clone().setY(H) : boven(d.toon, 14), ver: 100, open }];
    case 'onthulling': return [{ naam: d.toon, tekst: merk(heet(d.toon)), pos: d.ver ? new Vector3(d.steeg.b[0], H ?? 14, -d.steeg.b[1]) : boven(d.toon, 14), ver: 0, open }]; // wijst zichzelf
    case 'volg': return [{ naam: d.toon, tekst: merk(zeg(`Houd de ${d.toon} in beeld`, `Keep the ${heet(d.toon)} in shot`)), pos: new Vector3(d.langs[2][0], H ?? 7, -d.langs[2][1]), ver: 110, open }];
    case 'zweef': return [{ naam: d.om, tekst: merk(zeg('Rem af bij het carillon', 'Brake by the carillon')), pos: new Vector3(d.x, H ?? 48, d.z), ver: 90, open }];
    case 'duik': return [{ naam: d.toon, tekst: merk(zeg('Duik de Markt op', 'Dive onto the Markt')), pos: d.bij ? new Vector3(d.bij[0], H ?? 14, -d.bij[1]) : boven(d.toon, 14), ver: 85, open }];
    case 'sprint': return d.langs.map((l, i) => ({ naam: merk(['Turfmarkt', 'Gouwe'][i], i), tekst: zeg('Vol gas', 'Full throttle'), pos: new Vector3(l[1][0], H ?? 6.5, -l[1][1]), ver: 70, open }));
    case 'rakel': return [];
  }
}

/** Welke knop een open opdracht op deze plek van je vraagt: gas boven het rechte water, de rem bij het carillon. */
export function knopTip(opdrachten: readonly Opdracht[], stand: readonly OpStand[], t: Toestand): 'gas' | 'rem' | null {
  const { x, y, z } = t.pos; for (const [i, { doel: d }] of opdrachten.entries()) {
    if (stand[i].klaar) continue; if (d.wat === 'sprint' && y < d.hoog + 1.5 && d.langs.some(l => langsLijn(x, -z, l) < d.breed)) return 'gas'; if (d.wat === 'zweef' && y > d.laag && Math.hypot(x - d.x, z - d.z) < d.straal + 6) return 'rem';
  }
  return null;
}
