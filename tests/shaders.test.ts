import { expect, test } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';

// Een opmerking halverwege een regel zet stilletjes de rest van die regel uit. De bomen verloren daardoor hun bladeren.
test('in de shaders staat geen code achter een opmerking', () => {
  let regels = 0;
  for (const map of ['../src/beeld/shaders/', '../src/amstelveen/beeld/shaders/'].map(m => new URL(m, import.meta.url))) for (const naam of readdirSync(map)) readFileSync(new URL(naam, map), 'utf8').split('\n').forEach((r, i) => { regels++; const na = r.split(/(?<!:)\/\//)[1] ?? ''; expect(/\w\s*[-+*/]?=\s*[\w(.-].*;/.test(na) ? `${naam}:${i + 1}` : '').toBe(''); });
  expect(regels).toBeGreaterThan(200);
});
