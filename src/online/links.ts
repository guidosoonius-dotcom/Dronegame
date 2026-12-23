// Rechtstreekse verbindingen tussen de toestellen in een race (WebRTC). Elk paar heeft twee lijnen: `vast` komt altijd aan,
// `snel` mag een bericht kwijtraken en is voor de plek van je drone. Lukt een verbinding niet, dan gaat alles via de bus.
export interface Sein { van: string; naar: string; p: number; sdp: { type: 'offer' | 'answer'; sdp: string } }
export interface LinkOren { sein(s: Omit<Sein, 'van'>): void; vast(van: string, m: unknown): void; snel(van: string, d: Float32Array): void; anders(): void }
interface Link { pc: RTCPeerConnection; vast: RTCDataChannel; snel: RTCDataChannel; p: number; sinds: number; kwijt: number }

const STUN = [{ urls: 'stun:stun.cloudflare.com:3478' }], WACHT = [9000, 14000, 25000, 60000], VEEL = 12;
export const kanLinks = () => typeof RTCPeerConnection === 'function';

export class Links {
  private readonly m = new Map<string, Link>(); private readonly poging = new Map<string, number>(); private wie = new Set<string>(); private readonly ik: string; private readonly oren: LinkOren; private dicht = false;
  constructor(ik: string, oren: LinkOren) { this.ik = ik; this.oren = oren; }

  open(id: string) { return this.m.get(id)?.vast.readyState === 'open'; }
  get aantal() { let n = 0; for (const id of this.m.keys()) if (this.open(id)) n++; return n; }

  /** Met wie we verbonden willen zijn. Van elk paar begint het toestel met het kleinste nummer. */
  metWie(ids: string[]) { this.wie = new Set(ids); for (const id of [...this.m.keys()]) if (!this.wie.has(id)) this.weg(id); for (const id of [...this.poging.keys()]) if (!this.wie.has(id)) this.poging.delete(id); }

  /** Een paar keer per seconde: begin wat nog moet beginnen, en probeer opnieuw wat niet lukte. */
  stap(nu: number) {
    if (this.dicht || !kanLinks()) return;
    for (const id of this.wie) {
      const l = this.m.get(id), n = this.poging.get(id) ?? 0;
      if (l && l.pc.connectionState === 'disconnected') { l.kwijt ||= nu; if (nu - l.kwijt > 5000) this.weg(id); } else if (l) l.kwijt = 0;
      if (this.ik > id) continue; if (!l) { if (n < WACHT.length) { this.poging.set(id, n + 1); void this.begin(id, n + 1, nu); } }
      else if (!this.open(id) && nu - l.sinds > WACHT[Math.min(WACHT.length - 1, l.p - 1)]) this.weg(id);
    }
  }

  private maak(id: string, p: number): Link {
    this.weg(id, true); const pc = new RTCPeerConnection({ iceServers: STUN }), vast = pc.createDataChannel('vast', { negotiated: true, id: 0 }), snel = pc.createDataChannel('snel', { negotiated: true, id: 1, ordered: false, maxRetransmits: 0 }), l: Link = { pc, vast, snel, p, sinds: performance.now(), kwijt: 0 };
    snel.binaryType = 'arraybuffer'; this.m.set(id, l); const zelfde = () => this.m.get(id) === l;
    vast.onopen = () => { if (zelfde()) { this.poging.set(id, 1); this.oren.anders(); } }; vast.onclose = () => { if (zelfde()) this.weg(id); };
    vast.onmessage = e => { if (typeof e.data !== 'string' || e.data.length > 20000) return; try { this.oren.vast(id, JSON.parse(e.data)); } catch { /* geen geldig bericht */ } };
    snel.onmessage = e => { if (e.data instanceof ArrayBuffer && e.data.byteLength <= 512 && e.data.byteLength % 4 === 0) this.oren.snel(id, new Float32Array(e.data)); };
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed' && zelfde()) this.weg(id); }; return l;
  }
  private weg(id: string, stil = false) { const l = this.m.get(id); if (!l) return; this.m.delete(id); const was = l.vast.readyState === 'open'; l.pc.close(); if (was && !stil) this.oren.anders(); }

  /** Wacht tot het toestel weet hoe het bereikbaar is. Alles gaat dan in één bericht over de bus. */
  private async verzamel(pc: RTCPeerConnection) { if (pc.iceGatheringState !== 'complete') await new Promise<void>(k => { const t = setTimeout(k, 1500); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); k(); } }); }); return pc.localDescription!; }
  private zend(naar: string, p: number, d: RTCSessionDescription) { if (!this.dicht) this.oren.sein({ naar, p, sdp: { type: d.type as 'offer' | 'answer', sdp: d.sdp } }); }

  private async begin(id: string, p: number, nu: number) {
    try { const l = this.maak(id, p); l.sinds = nu; await l.pc.setLocalDescription(await l.pc.createOffer()); const d = await this.verzamel(l.pc); if (this.m.get(id) === l) this.zend(id, p, d); } catch { this.weg(id); }
  }
  async hoor(s: Sein) {
    if (this.dicht || !kanLinks() || s.naar !== this.ik || typeof s.sdp?.sdp !== 'string' || s.sdp.sdp.length > 20000) return;
    try {
      if (s.sdp.type === 'offer') { if (this.ik < s.van || this.m.size >= VEEL) return; const l = this.maak(s.van, s.p); await l.pc.setRemoteDescription(s.sdp); await l.pc.setLocalDescription(await l.pc.createAnswer()); const d = await this.verzamel(l.pc); if (this.m.get(s.van) === l) this.zend(s.van, s.p, d); }
      else { const l = this.m.get(s.van); if (l && l.p === s.p && l.pc.signalingState === 'have-local-offer') await l.pc.setRemoteDescription(s.sdp); }
    } catch { this.weg(s.van); }
  }

  vast(id: string, m: object) { const l = this.m.get(id); if (l?.vast.readyState !== 'open') return false; try { l.vast.send(JSON.stringify(m)); return true; } catch { return false; } }
  snel(id: string, d: Float32Array<ArrayBuffer>) { const l = this.m.get(id); if (l?.snel.readyState !== 'open' || l.snel.bufferedAmount > 4000) return; try { l.snel.send(d); } catch { /* volgende keer beter */ } }
  sluit() { this.dicht = true; for (const id of [...this.m.keys()]) this.weg(id, true); }
}
