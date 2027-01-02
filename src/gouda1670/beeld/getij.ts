// Het water van de Haven gaat met het tij mee; het water in de stad staat stil. Daarom is de Haven een eigen vlak: in het donkere gewelf loopt het schuin van het ene peil naar het andere, en zijn de deuren dicht, dan staat daar een trede.
import * as THREE from 'three';
import type { Podium } from '../../beeld/levend';
import { zetPeil } from '../../beeld/spiegel';
import { HAVENAS, inSluis, naarHaven, SLUIS, SP } from '../stad/sluis';
import { TIJ, TONEEL, zacht } from '../stad/toneel';
import { getijwater } from './shaders/omgeving';

/** De vorm: een fijn rooster in het gewelf, in tweeën gedeeld bij de deuren, en daarna een brede strook langs de Haven. `aKant`: 0 is de stad, 1 de Haven. */
function vorm() {
  const punten: number[] = [], kant: number[] = [], ix: number[] = [], zet = (u: number, v: number, k: number) => { const [x, y] = SP(u, v); punten.push(x, 0, -y); kant.push(k); return kant.length - 1; }, B = 2.75, breed = 12, naad = (v: number) => SLUIS.spil + 0.9 * (1 - Math.min(1, Math.abs(v) / (SLUIS.b + 0.1)));
  const rooster = (n: number, k: number, u: (i: number, v: number) => number) => { const r: number[][] = []; for (let i = 0; i <= n; i++) r.push(Array.from({ length: breed + 1 }, (_, j) => { const v = -B + (2 * B * j) / breed; return zet(u(i, v), v, k); })); for (let i = 0; i < n; i++) for (let j = 0; j < breed; j++) ix.push(r[i][j], r[i][j + 1], r[i + 1][j + 1], r[i][j], r[i + 1][j + 1], r[i + 1][j]); };
  rooster(26, 0, (i, v) => -SLUIS.half + 0.05 + ((naad(v) + SLUIS.half - 0.05) * i) / 26); rooster(7, 1, (i, v) => naad(v) + ((SLUIS.half + 0.1 - naad(v)) * i) / 7);
  const lijn: [number, number][] = [SP(SLUIS.half + 0.1, 0), ...HAVENAS], H = 15, rand = lijn.map(([x, y], i) => { const [ax, ay] = lijn[Math.max(0, i - 1)], [bx, by] = lijn[Math.min(lijn.length - 1, i + 1)], l = Math.hypot(bx - ax, by - ay), [nx, ny] = i ? [-(by - ay) / l, (bx - ax) / l] : [-Math.sin(SLUIS.hoek), Math.cos(SLUIS.hoek)]; return [1, -1].map(s => { punten.push(x + nx * H * s, 0, -(y + ny * H * s)); kant.push(1); return kant.length - 1; }); });
  for (let i = 1; i < rand.length; i++) { const [a, b] = rand[i - 1], [c, d] = rand[i]; ix.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(punten, 3)); g.setAttribute('aKant', new THREE.Float32BufferAttribute(kant, 1)); g.setIndex(ix); return g;
}

export class Getij {
  private readonly u = { uHaven: { value: TONEEL.haven as number }, uDeur: { value: 0 }, uStroom: { value: 0 } }; private readonly cam: THREE.Camera;
  constructor(p: Podium) { Object.assign(p.u, this.u); this.cam = p.cam; p.zet(new THREE.Mesh(vorm(), p.mat(getijwater, { side: THREE.DoubleSide })), 2.2); }
  stap() {
    const { haven, deur } = TONEEL, { x, z } = this.cam.position, [u] = inSluis(x, -z), ver = naarHaven(x, -z); this.u.uHaven.value = haven; this.u.uDeur.value = deur; this.u.uStroom.value = ((TIJ.stad - haven) / (TIJ.stad - TIJ.eb)) * (1 - deur);
    zetPeil(TIJ.stad + (haven - TIJ.stad) * (1 - zacht(13, 32, ver)) * zacht(-3, 7, u), 0.5); // de spiegel hoort bij het water waar je boven vliegt
  }
}
