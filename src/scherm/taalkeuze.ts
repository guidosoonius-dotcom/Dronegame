// Het schakelaartje NL en EN op het startscherm. Het werkt al tijdens het laden, dus los van de rest van het spel.
import { SLEUTEL } from '../sleutel';
import { TAAL, type Taal } from '../taal';

export function koppelTaal() {
  for (const k of document.querySelectorAll<HTMLButtonElement>('#talen button')) {
    const v = k.dataset.v as Taal; k.setAttribute('aria-pressed', String(v === TAAL));
    k.onclick = () => { if (v === TAAL) return; try { localStorage.setItem(SLEUTEL, JSON.stringify({ ...(JSON.parse(localStorage.getItem(SLEUTEL) ?? '{}') as object), taal: v })); } catch { /* privévenster: dan onthouden we niets */ } location.reload(); };
  }
}
