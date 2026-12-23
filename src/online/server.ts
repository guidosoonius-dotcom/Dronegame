// De eigen database van Rakelings bij Supabase: het scorebord en de ontmoetingsplek voor races met vrienden.
// De sleutel hieronder is bedoeld om openbaar te zijn. De browser kan er alleen de vijf gecontroleerde functies mee aanroepen (supabase/migrations).
const proef = import.meta.env.DEV || import.meta.env.MODE === 'proef';
export const SERVER = { url: (proef && globalThis.localStorage?.getItem('rakelings.server')) || 'https://bwtvafopmylelrqenjge.supabase.co', sleutel: 'sb_publishable_b1k37J_b7XNZzZbcVBLIvQ_f-ursXeu' };

/** Roept een functie in de database aan. `null` als er geen verbinding is of het te lang duurt; het spel gaat dan gewoon door. */
export async function roep<T>(functie: string, gegevens: Record<string, unknown>, ms = 7000): Promise<T | null> {
  const stop = new AbortController(), klok = setTimeout(() => stop.abort(), ms);
  try {
    const r = await fetch(`${SERVER.url}/rest/v1/rpc/${functie}`, { method: 'POST', signal: stop.signal, headers: { apikey: SERVER.sleutel, 'Content-Type': 'application/json' }, body: JSON.stringify(gegevens) });
    return r.ok ? ((await r.json()) as T) : null;
  } catch { return null; } finally { clearTimeout(klok); }
}

/** Een willekeurige reeks hexcijfers, bijvoorbeeld als sleutel van dit toestel. */
export const hex = (bytes: number) => Array.from(crypto.getRandomValues(new Uint8Array(bytes)), b => b.toString(16).padStart(2, '0')).join('');

export const NAAMLENGTE = 16;
/** Een naam zoals hij op het bord en in de lucht mag staan. De database controleert hem nog een keer, en strenger. */
export const netteNaam = (n: unknown) => (typeof n === 'string' ? n.normalize('NFC').replace(/\s+/g, ' ').replace(/[^\p{L}\p{N} .'’-]/gu, '').replace(/ +/g, ' ').trim().slice(0, NAAMLENGTE).trim() : '');
