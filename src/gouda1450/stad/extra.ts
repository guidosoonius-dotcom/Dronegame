// Wie er in 1450 voor het oog bij komt, staat bij de mensen zelf (src/gouda1450/stad/mensen1450.ts).
import type { Extra } from '../../stad/extra';
export type { Extra };
export const EXTRA: Extra[] = [];
export const plekVan = (e: Extra): [number, number] => [e.a, e.b];
