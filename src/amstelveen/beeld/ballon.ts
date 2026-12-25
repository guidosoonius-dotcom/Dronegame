// De luchtballon van de maker boven de berm van de A9. Een eigen net en een eigen shader: zo gloeit hij als de brander aanslaat, en blijven de letters van dichtbij en van ver scherp.
import * as THREE from 'three';
import type { Podium } from '../../beeld/levend';
import { LAAG } from '../../beeld/spiegel';
import { bouwBallon, MAAT, naamveld } from '../stad/ballon';
import { ballon } from './shaders/ballon';

/** Waar de mand hangt (oost, noord, hoogte van de vloer), hoe hij gedraaid is en hoe hard de brander staat. */
export interface Stand { x: number; y: number; h: number; w: number; vlam: number }

export class Ballon {
  readonly beeld: THREE.Mesh; private readonly stand: Stand; private readonly plek = { value: new THREE.Vector4() }; private readonly vlam = { value: 0 }; private readonly bol = new THREE.Sphere(new THREE.Vector3(), 13.5);
  constructor(p: Podium, stand: Stand) {
    this.stand = stand; const v = naamveld(), t = new THREE.DataTexture(v.a, v.b, v.h, THREE.RedFormat, THREE.UnsignedByteType); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.unpackAlignment = 1; t.anisotropy = 4; t.needsUpdate = true;
    this.beeld = p.zet(new THREE.Mesh(bouwBallon(), p.mat(ballon, { side: THREE.DoubleSide, uniforms: { ...p.u, uPlek: this.plek, uVlam: this.vlam, uTekst: { value: t }, uNaam: { value: MAAT.rond / (MAAT.letter * v.breed) } } })), 1); this.beeld.layers.enable(LAAG);
  }
  /** `buiten`: of er van binnen iets van buiten te zien is. */
  stap(kegel: THREE.Frustum, buiten: boolean) {
    const s = this.stand, c = this.bol.center; this.plek.value.set(s.x, s.h, -s.y, s.w); this.vlam.value = s.vlam; let in1 = false; for (const y of [s.h + 11, -2.2 - s.h - 11]) { c.set(s.x, y, -s.y); in1 ||= kegel.intersectsSphere(this.bol); } this.beeld.visible = buiten && in1; // zelf in beeld, of zijn spiegelbeeld in het water
  }
}
