import type * as THREE from 'three';
import type { Vlakvuller } from './vlakvuller';

/** Een klein kaartje met de vage lucht: de nevel en de weerschijn zoeken hun kleur daarin op. `stap` tekent het opnieuw als het licht veranderd is. */
export interface Nevel { readonly kaart: THREE.Texture; stap(u: Record<string, THREE.IUniform>): void }
/** In Gouda rekent elke shader de vage lucht zelf uit; Amstelveen heeft er een kaartje voor (src/amstelveen/beeld/nevel.ts). */
export const bouwNevel = (_vul: Vlakvuller, _u: Record<string, THREE.IUniform>): Nevel | null => null;
