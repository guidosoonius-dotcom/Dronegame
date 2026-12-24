// Haalt alle bestanden van de stad op en telt mee hoeveel er binnen is. Begint al terwijl het spel zelf nog onderweg is; wie een bestand nodig heeft, vraagt het hier.
import { ALLES, SAMEN } from './bestanden';

const kast = new Map<string, Promise<Blob>>(); let binnen = 0, melding: (deel: number) => void = () => {}, laatst = 0;

async function haal(url: string): Promise<Blob> {
  const r = await fetch(url, { priority: url.includes('.webp') ? 'low' : 'high' }); if (!r.ok || !r.body) throw new Error(`${url}: ${r.status}`);
  const delen: Uint8Array<ArrayBuffer>[] = [], lezer = r.body.getReader();
  for (;;) { const { done, value } = await lezer.read(); if (done) break; delen.push(value); binnen += value.length; if (performance.now() - laatst > 220) { laatst = performance.now(); melding(Math.min(1, binnen / SAMEN)); } }
  return new Blob(delen, { type: url.includes('.webp') ? 'image/webp' : 'text/plain' });
}

export function beginMetHalen(meld: (deel: number) => void) { melding = meld; for (const url of Object.values(ALLES)) bestand(url).catch(() => 0); }

/** Elk bestand wordt één keer gebruikt; daarna mag het geheugen weer vrij. */
function bestand(url: string, neem = false): Promise<Blob> { const b = kast.get(url) ?? haal(url); if (neem) kast.delete(url); else kast.set(url, b); return b; }

/** De tekstbestanden zijn ingepakt; dit geeft de losse getallen. */
export async function pakUit(url: string): Promise<ArrayBuffer> {
  const rauw = Uint8Array.from(atob(await (await bestand(url, true)).text()), c => c.charCodeAt(0));
  return new Response(new Blob([rauw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
}
/** Een beeld, klaar om te tekenen. */
export async function beeldVan(url: string): Promise<HTMLImageElement> {
  const plek = URL.createObjectURL(await bestand(url, true)), b = new Image(); b.src = plek; try { await b.decode(); } finally { URL.revokeObjectURL(plek); } return b;
}
