// 1450 staat op hetzelfde adres als het Gouda van nu, maar bewaart zijn scores en album apart. Je taal, besturing en geluid neemt het de eerste keer over.
import * as nu from '../sleutel';
export const SLEUTEL = 'rakelings.1450', ALBUM = 'rakelings.1450.album';

const MEE = ['taal', 'besturing', 'gevoeligheid', 'omgekeerd', 'geluid', 'muziek', 'comfort', 'beeld', 'slinger', 'scherm', 'rondes'];
try {
  if (!localStorage.getItem(SLEUTEL)) { const oud = JSON.parse(localStorage.getItem(nu.SLEUTEL) ?? '{}') as Record<string, unknown>; localStorage.setItem(SLEUTEL, JSON.stringify(Object.fromEntries(MEE.filter(k => k in oud).map(k => [k, oud[k]])))); }
} catch { /* privévenster, of geen browser */ }
