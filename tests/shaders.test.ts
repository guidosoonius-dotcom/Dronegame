import { expect, test } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';

// Een opmerking halverwege een regel zet stilletjes de rest van die regel uit. De bomen verloren daardoor hun bladeren.
test('in de shaders staat geen code achter een opmerking', () => {
  let regels = 0;
  for (const map of ['../src/beeld/shaders/', '../src/amstelveen/beeld/shaders/'].map(m => new URL(m, import.meta.url))) for (const naam of readdirSync(map)) readFileSync(new URL(naam, map), 'utf8').split('\n').forEach((r, i) => { regels++; const na = r.split(/(?<!:)\/\//)[1] ?? ''; expect(/\w\s*[-+*/]?=\s*[\w(.-].*;/.test(na) ? `${naam}:${i + 1}` : '').toBe(''); });
  expect(regels).toBeGreaterThan(200);
});

// Met kantverzachting rekent de videokaart waarden bij de rand van een driehoek door tot buiten hun grenzen. Bruine bootjes kregen daardoor af en toe een felblauw vierkantje.
test('waarden van hoekpunten blijven binnen hun grenzen', () => {
  const los = ['../src/beeld/shaders/', '../src/amstelveen/beeld/shaders/'].map(m => new URL(m, import.meta.url)).flatMap(map => readdirSync(map).flatMap(naam => [...readFileSync(new URL(naam, map), 'utf8').matchAll(/uitFoto\(vK\.rgb\)|float o=vT\.z/g)].map(m => `${naam}: ${m[0]}`)));
  expect(los).toEqual([]); const deel = readFileSync(new URL('../src/beeld/shaders/gedeeld.ts', import.meta.url), 'utf8'); expect(deel).toContain('min(max(k,0.),vec3(40.))');
});
