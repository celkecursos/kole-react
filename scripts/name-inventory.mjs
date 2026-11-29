// Collects everything that has a name in kole's public API and CSS, for the
// 1.0 name table (migracao-1.0). Read only: it doesn't change any project file.
//   node scripts/name-inventory.mjs   (grava migracao/1.0/inventario.json)
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createRequire } from 'node:module';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const ts = createRequire(join(ROOT, 'package.json'))('typescript');
const result = process.argv[2] ?? join(ROOT, 'migracao/1.0/inventario.json');

// ---------------------------------------------------------------- TypeScript
const config = ts.getParsedCommandLineOfConfigFile(join(ROOT, 'tsconfig.build.json'), {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} });
const program = ts.createProgram([join(ROOT, 'src/index.ts')], config.options);
const tc = program.getTypeChecker();
const index = program.getSourceFile(join(ROOT, 'src/index.ts'));
const module = tc.getSymbolAtLocation(index);
const exported = tc.getExportsOfModule(module);

const rel = (f) => relative(ROOT, f).replace(/\\/g, '/');
const exports = [];
const fields = new Map(); // field name -> Set("Type.field")
const literals = new Map(); // literal value -> Set("Type.field" | "Type")
const annotate = (map, key, where) => { if (!map.has(key)) map.set(key, new Set()); map.get(key).add(where); };

function literalsOf(type, where, seen = new Set()) {
  if (!type || seen.has(type)) return;
  seen.add(type);
  if (type.isStringLiteral()) annotate(literals, type.value, where);
  else if (type.isUnion()) type.types.forEach((t) => literalsOf(t, where, seen));
}
function fieldsOf(type, owner) {
  for (const p of tc.getPropertiesOfType(type)) {
    const decl = p.valueDeclaration ?? p.declarations?.[0];
    // only what belongs to kole (not the props inherited from HTML/React)
    if (!decl || !rel(decl.getSourceFile().fileName).startsWith('src/')) continue;
    annotate(fields, p.name, `${owner}.${p.name}`);
    literalsOf(tc.getNonNullableType(tc.getTypeOfSymbolAtLocation(p, decl)), `${owner}.${p.name}`);
  }
}

for (const s of exported) {
  const target = s.flags & ts.SymbolFlags.Alias ? tc.getAliasedSymbol(s) : s;
  const decl = target.declarations?.[0];
  const file = decl ? rel(decl.getSourceFile().fileName) : '';
  let type = 'valor';
  if (target.flags & ts.SymbolFlags.Interface) type = 'interface';
  else if (target.flags & ts.SymbolFlags.TypeAlias) type = 'tipo';
  else if (target.flags & ts.SymbolFlags.Function) type = /^[A-Z]/.test(s.name) ? 'componente' : 'funcao';
  else if (target.flags & ts.SymbolFlags.Variable) type = /^[A-Z][a-z]/.test(s.name) ? 'componente' : /^[A-Z_0-9]+$/.test(s.name) ? 'constante' : 'variavel';
  exports.push({ nome: s.name, tipo: type, arquivo: file });
  if (type === 'interface' || type === 'tipo') {
    const t = tc.getDeclaredTypeOfSymbol(target);
    literalsOf(t, s.name);
    if (t.isUnion()) t.types.forEach((u) => (u.flags & ts.TypeFlags.Object) && fieldsOf(u, s.name));
    else if (t.flags & ts.TypeFlags.Object || t.isIntersection()) fieldsOf(t, s.name);
  }
  if (type === 'constante' && decl) {
    const t = tc.getTypeOfSymbolAtLocation(target, decl);
    // keys of a configuration object (`{ pequeno: …, medio: … }`); lists don't count
    if (t.flags & ts.TypeFlags.Object && !tc.isArrayType(t) && !tc.isTupleType(t))
      for (const p of tc.getPropertiesOfType(t)) annotate(literals, p.name, `${s.name} (chave)`);
  }
}

// ---------------------------------------------------------------- CSS
const css = [];
(function ler(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) ler(p);
    else if (f.endsWith('.css')) css.push(p);
  }
})(join(ROOT, 'src'));
const classes = new Map();
const tokens = new Map();
for (const f of css) {
  const s = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of s.matchAll(/\.(lp-[A-Za-z0-9_-]+)/g)) annotate(classes, m[1], rel(f));
  for (const m of s.matchAll(/(--[A-Za-z0-9-]+)\s*:/g)) annotate(tokens, m[1], rel(f));
}
// classes built in TSX ('lp-' + …) and data-* attributes
const tsx = [];
(function ler(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) ler(p);
    else if (/\.tsx?$/.test(f)) tsx.push(p);
  }
})(join(ROOT, 'src'));
const dataAttr = new Map();
const classesDinamicas = new Set();
for (const f of tsx) {
  const s = readFileSync(f, 'utf8');
  for (const m of s.matchAll(/['"`](?:data-)([a-z-]+)['"`=]/g)) annotate(dataAttr, `data-${m[1]}`, rel(f));
  for (const m of s.matchAll(/data-([a-z][a-z-]*)=/g)) annotate(dataAttr, `data-${m[1]}`, rel(f));
  for (const m of s.matchAll(/`[^`]*lp-[a-z-]*\$\{[^`]*`/g)) classesDinamicas.add(`${rel(f)}: ${m[0].slice(0, 90)}`);
}

// ---------------------------------------------------------------- arquivos
const files = [];
(function ler(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) { files.push(rel(p) + '/'); ler(p); }
    else files.push(rel(p));
  }
})(join(ROOT, 'src'));
const packageValue = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));

// ---------------------------------------------------------------- palavras
const words = new Map();
const wrap = (n) => n.replace(/^--|^lp-|^data-/, '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2').split(/[\s_-]+/).filter(Boolean).map((p) => p.toLowerCase());
const count = (n, de) => wrap(n).forEach((p) => annotate(words, p, de));
exports.forEach((e) => count(e.nome, 'export'));
fields.forEach((_, n) => count(n, 'campo'));
literals.forEach((_, n) => count(n, 'literal'));
classes.forEach((_, n) => count(n, 'classe'));
tokens.forEach((_, n) => count(n, 'token'));
dataAttr.forEach((_, n) => count(n, 'data'));

const list = (m) => Object.fromEntries([...m].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, [...v].sort()]));
writeFileSync(result, JSON.stringify({
  geradoEm: new Date().toISOString(),
  versao: packageValue.version,
  totais: {
    exports: exports.length, campos: fields.size, literais: literals.size, classes: classes.size, tokens: tokens.size,
    dataAttr: dataAttr.size, arquivos: files.length, palavras: words.size,
  },
  exports: exports.sort((a, b) => a.nome.localeCompare(b.nome)),
  campos: list(fields),
  literais: list(literals),
  classes: list(classes),
  classesDinamicas: [...classesDinamicas],
  tokens: list(tokens),
  dataAttr: list(dataAttr),
  pacote: { exports: Object.keys(packageValue.exports ?? {}), chaveArmazenamento: 'lp-preferencias' },
  arquivos: files,
  palavras: Object.fromEntries([...words].sort((a, b) => b[1].size - a[1].size || a[0].localeCompare(b[0])).map(([k, v]) => [k, [...v]])),
}, null, 1));
console.log('inventário:', result);
