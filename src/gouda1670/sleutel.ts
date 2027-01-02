// 1670 staat op hetzelfde adres als het Gouda van nu, maar bewaart zijn scores en album apart. Je taal, besturing en geluid neemt het de eerste keer over.
export const SLEUTEL = 'rakelings.1670', ALBUM = 'rakelings.1670.album';

const NU = 'rakelings.stap0'; // de sleutel van het Gouda van nu (src/sleutel.ts); die hier ophalen zou die van 1450 geven
const MEE = ['taal', 'besturing', 'gevoeligheid', 'omgekeerd', 'geluid', 'muziek', 'comfort', 'beeld', 'slinger', 'scherm', 'rondes'];
try {
  if (!localStorage.getItem(SLEUTEL)) { const oud = JSON.parse(localStorage.getItem(NU) ?? '{}') as Record<string, unknown>; localStorage.setItem(SLEUTEL, JSON.stringify(Object.fromEntries(MEE.filter(k => k in oud).map(k => [k, oud[k]])))); }
} catch { /* privévenster, of geen browser */ }
