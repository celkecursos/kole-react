// Second pass (`kole-migrate --types`): an app on 1.0 with what it built on its own still in 0.x names.
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
let folder;
let result;
let app;

before(async () => {
  // same depth as example-types, so `paths` reaches the 1.0 src
  folder = mkdtempSync(join(HERE, '.tmp-'));
  cpSync(join(HERE, 'example-types'), folder, { recursive: true });
  const { migrateTypes } = await import('./kole-migrate.mjs');
  result = migrateTypes([folder], { write: true });
  app = readFileSync(join(folder, 'src/App.tsx'), 'utf8');
});
after(() => rmSync(folder, { recursive: true, force: true }));

const toCheck = () => result.toCheck.map((p) => `${p.reason}: ${p.excerpt}`).join('\n');

test('untyped constant handed to a kole prop: keys, nested too', () => {
  assert.match(app, /const NAV = \[\{ items: \[\{ label: 'Chat', icon: 'message-square', route: '\/' \}\] \}\];/);
});

test('.map callback and reads of the renamed key', () => {
  assert.match(app, /docs\.map\(\(d\) => \(\{ value: d\.id, label: d\.nome \}\)\)/);
  assert.match(app, /options\.map\(\(o\) => o\.value\)/);
});

test('function passed to .map, spread base and both branches', () => {
  assert.match(app, /const base = \{ id: `\$\{d\.id\}-\$\{i\}`, title: d\.nome, excerpt: '…' \};/);
  assert.match(app, /\{ \.\.\.base, detail: 'web', href: d\.url \}/);
  assert.match(app, /\{ \.\.\.base, detail: `Página \$\{i\}` \}/);
});

test("the app's own union type and its values, with a note to confirm", () => {
  assert.match(app, /type Tone = 'success' \| 'warning' \| 'danger';/);
  assert.match(app, /ready: \{ rotulo: 'Pronto', tom: 'success' \}/);
  assert.match(app, /failed: \{ rotulo: 'Erro', tom: 'danger' \}/);
  assert.match(toCheck(), /the app's type Tone changed/);
});

test("the app's own data and names stay", () => {
  assert.match(app, /const own = \{ rotulo: 'só do app', valor: 1 \};/);
  assert.match(app, /const \{ rotulo, tom \} = TONES\.ready;/);
  assert.match(app, /situacao: 'concluida' \| 'erro';/);
});

test('a value typed outside a named union is listed, not changed', () => {
  assert.match(toCheck(), /maybe from a backend: convert it to kole's .*stored\.situacao/);
  // the error left on that line is the same item: it isn't listed twice
  assert.equal(result.toCheck.filter((p) => p.reason === 'type error left').length, 0);
  assert.equal(result.toCheck.length, 2);
});
