// De Markt van nu, vastgelegd vanaf het rondje dat je in de sprong vliegt (tools/gouda1450/nu.mjs), op volgorde.
const nummer = (url: string) => Number(/\/(\d+)[^/]*\.webp/.exec(url)?.[1] ?? 0);
export const FOTO = Object.values(import.meta.glob<string>('./later/nu/*.webp', { query: '?url', import: 'default', eager: true })).sort((a, b) => nummer(a) - nummer(b));
