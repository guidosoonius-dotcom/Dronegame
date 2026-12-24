// De ontmoetingsplek van een race: wie er is, en berichten aan iedereen met dezelfde code. Loopt via Supabase Realtime.
// Pas geladen als iemand een race opent; wie alleen vliegt, merkt er niets van.
import { PLAATS } from '../plaats';
import { SERVER } from './server';

export interface Bus { stuur(soort: string, gegevens: object): void; toon(wie: object): void; sluit(): void }
export interface BusOren { leden(l: unknown[]): void; bericht(soort: string, gegevens: unknown): void; verbonden(aan: boolean): void }
/** Lukt pas als je binnen bent en weet wie er al zijn. */
export type MaakBus = (code: string, id: string, oren: BusOren) => Promise<Bus>;

export const supabaseBus: MaakBus = async (code, id, oren) => {
  const { RealtimeClient } = await import('@supabase/realtime-js');
  const c = new RealtimeClient(`${SERVER.url.replace(/^http/, 'ws')}/realtime/v1`, { params: { apikey: SERVER.sleutel }, heartbeatIntervalMs: 15000 });
  const k = c.channel(`race:${PLAATS.kanaal}${code}`, { config: { broadcast: { self: false, ack: false }, presence: { key: id } } }); let ik: object | null = null, dicht = false;
  const sluit = () => { dicht = true; void k.unsubscribe(); void c.disconnect(); }, leden = () => Object.values(k.presenceState()).map(m => m[m.length - 1]);
  await new Promise<void>((goed, fout) => {
    const klok = setTimeout(() => { sluit(); fout(new Error('verbinding')); }, 10000); let binnen = false, klaar = false; const af = () => { if (klaar) return; klaar = true; clearTimeout(klok); goed(); };
    k.on('presence', { event: 'sync' }, () => { oren.leden(leden()); if (binnen) af(); });
    k.on('broadcast', { event: '*' }, m => oren.bericht(m.event, m.payload));
    k.subscribe(s => {
      if (dicht) return; const aan = s === 'SUBSCRIBED'; oren.verbonden(aan); if (!aan) return;
      binnen = true; if (ik) void k.track(ik); setTimeout(af, 2500); // na een onderbreking meld je je opnieuw
    });
  });
  return { stuur: (soort, gegevens) => { if (k.state === 'joined') void k.send({ type: 'broadcast', event: soort, payload: gegevens }); }, toon: wie => { ik = wie; if (k.state === 'joined') void k.track(wie as Record<string, unknown>); }, sluit };
};
