import type * as THREE from 'three';
import type { Wie } from '../stad/dieren';
import type { Stad } from '../stad/uitpakken';
import type { Blik } from './keuze';
import type { Stijl } from './sfeer';

/** Wat er nodig is om zelf iets in de wereld te zetten. */
export interface Podium { gl: THREE.WebGLRenderer; cam: THREE.PerspectiveCamera; wereld: THREE.Scene; u: Record<string, THREE.IUniform>; mat(s: { vertexShader: string; fragmentShader: string }, extra?: THREE.ShaderMaterialParameters): THREE.ShaderMaterial; zet<T extends THREE.Object3D>(o: T, volgorde?: number): T }
/** Verkeer en mensen die een stad zelf tekent, naast de groepen die overal hetzelfde werken. Gouda heeft dit niet nodig; Amstelveen wel (src/amstelveen/beeld/levend.ts). */
export interface Levend { stap(tijd: number, b: Blik, wie: Wie): void; sfeer(stijl: Stijl): void; readonly gerommel?: number } // gerommel: hoe hard je een vliegtuig hoort, van 0 tot 1
export const bouwLevend = (_p: Podium, _s: Stad): Levend | null => null;
