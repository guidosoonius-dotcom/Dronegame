/** Vervangt een stuk tekst dat er precies één keer in staat. Verandert de Goudse shader, dan valt het hier op en niet pas in beeld. */
export function vervang(s: string, oud: string, nieuw: string): string { if (s.split(oud).length !== 2) throw new Error(`staat er niet precies één keer: ${oud.slice(0, 60)}`); return s.replace(oud, () => nieuw); }
