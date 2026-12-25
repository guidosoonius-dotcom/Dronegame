// Een telefoon heeft weinig werkgeheugen. Wat eenmaal op de grafische chip staat en nooit meer verandert, hoeft daar niet ook nog eens in te liggen.
import type { BufferAttribute, BufferGeometry, InstancedBufferAttribute, Texture } from 'three';

/** Laat de hoekpunten van deze vormen los zodra ze op de chip staan. Alleen voor vormen waar daarna niemand meer in leest; wat per exemplaar verschilt blijft. */
export function vormLos(...vormen: BufferGeometry[]) {
  for (const g of vormen) {
    if (!g.boundingSphere) g.computeBoundingSphere(); // three rekent die anders pas uit bij het tekenen, en dan kunnen de punten al weg zijn
    for (const a of [...Object.values(g.attributes), g.index] as (BufferAttribute | null)[]) if (a?.isBufferAttribute && !(a as InstancedBufferAttribute).isInstancedBufferAttribute) a.onUpload(() => { a.array = a.array.slice(0, 0); });
  }
}

/** Laat het plaatje van een textuur los zodra het op de chip staat. */
export function beeldLos<T extends Texture>(t: T): T { t.onUpdate = () => { t.onUpdate = null; t.image = null; }; return t; }

/** Deze textuur is niet meer nodig, niet op de chip en niet in het geheugen. */
export function ruimOp(t: Texture) { t.dispose(); t.image = null; }
