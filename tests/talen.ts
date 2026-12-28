// Hulp voor de toetsen op taal: alle leesbare teksten van een pagina, en modules ophalen alsof de speler een taal koos.
import { vi } from 'vitest';

/** Woorden die in beide talen hetzelfde zijn, en dus geen vertaling nodig hebben. */
export const GELIJK = ['Rakelings', 'Gas', 'CUT!', 'Start', 'Routes', 'Route', 'Menu', 'Album', 'Winter', 'Code', 'Testronde', 'NL', 'EN', 'Nederlands', 'English', '© 3DBAG by tudelft3d and 3DGI', 'Gouda', 'Amstelveen', 'Delft', 'Waddinxveen', '0,0', '↻'];
export const teksten = (html: string) => { const s = html.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, ''); return [...[...s.matchAll(/>([^<>]+)</g)].map(m => m[1].trim()), ...[...s.matchAll(/ aria-label="([^"]+)"/g)].map(m => m[1])].filter(t => /[a-z]/i.test(t)); };
/** Haalt modules op alsof de speler deze taal koos. */
export async function in_<T>(taal: 'nl' | 'en', haal: () => Promise<T>): Promise<T> { vi.resetModules(); vi.stubGlobal('localStorage', { getItem: () => JSON.stringify({ taal }), setItem: () => {} }); return haal(); }
export const ruimOp = () => { vi.unstubAllGlobals(); vi.resetModules(); };
