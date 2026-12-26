import { DoubleSide, Ray, Vector3, type BufferGeometry } from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { tempo } from '../stad/tempo';
import type { Omgeving } from './vlucht';

const VER = 14;

/** De stad om tegen te botsen. `los` is wat er per stijl staat: de kramen van de weekmarkt of de ijsbaan. */
export function maakOmgeving<K extends string>(bots: BufferGeometry, los?: Record<K, BufferGeometry>, welk?: () => K): Omgeving {
  const vast = new MeshBVH(bots), per = new Map<string, MeshBVH>(), straal = new Ray(), hier = { point: new Vector3(), distance: 0, faceIndex: 0 }, daar = { point: new Vector3(), distance: 0, faceIndex: 0 };
  for (const k in los) per.set(k, new MeshBVH(los[k])); const bij = () => (welk ? per.get(welk()) : undefined);
  return {
    ...(tempo && { tempo: (p: Vector3) => tempo!(p.x, -p.z, p.y) }),
    afstand(p, uit) {
      let r = vast.closestPointToPoint(p, hier, 0, VER); const s = bij()?.closestPointToPoint(p, daar, 0, r?.distance ?? VER); if (s && (!r || s.distance < r.distance)) r = s;
      if (!r) { uit.set(0, 1, 0); return VER; }
      uit.copy(p).sub(r.point);
      if (r.distance > 1e-4) uit.divideScalar(r.distance);
      return r.distance;
    },
    kijk(p, richting, max) {
      straal.origin.copy(p); straal.direction.copy(richting); const ver = vast.raycastFirst(straal, DoubleSide, 0, max)?.distance ?? max;
      return bij()?.raycastFirst(straal, DoubleSide, 0, ver)?.distance ?? ver;
    },
  };
}
