import { DoubleSide, Ray, Vector3, type BufferGeometry } from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import type { Omgeving } from './vlucht';

const VER = 14;

export function maakOmgeving(bots: BufferGeometry): Omgeving {
  const bvh = new MeshBVH(bots), straal = new Ray(), doel = { point: new Vector3(), distance: 0, faceIndex: 0 };
  return {
    afstand(p, uit) {
      const r = bvh.closestPointToPoint(p, doel, 0, VER);
      if (!r) { uit.set(0, 1, 0); return VER; }
      uit.copy(p).sub(r.point);
      if (r.distance > 1e-4) uit.divideScalar(r.distance);
      return r.distance;
    },
    kijk(p, richting, max) {
      straal.origin.copy(p); straal.direction.copy(richting);
      return bvh.raycastFirst(straal, DoubleSide, 0, max)?.distance ?? max;
    },
  };
}
