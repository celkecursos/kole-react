// Collects everything that has a name in kole's public API and CSS, for the
// 1.0 name table (migracao-1.0). Read only: it doesn't change any project file.
//   node scripts/inventario-nomes.mjs   (grava migracao/1.0/inventario.json)
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createRequire } from 'node:module';

const RAIZ = new URL('..', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const ts = createRequire(join(RAIZ, 'package.json'))('typescript');
const saida = process.argv[2] ?? join(RAIZ, 'migracao/1.0/inventario.json');

// ---------------------------------------------------------------- TypeScript
const config = ts.getParsedCommandLineOfConfigFile(join(RAIZ, 'tsconfig.build.json'), {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} });
const programa = ts.createProgram([join(RAIZ, 'src/index.ts')], config.options);
const tc = programa.getTypeChecker();
const indice = programa.getSourceFile(join(RAIZ, 'src/index.ts'));
const modulo = tc.getSymbolAtLocation(indice);
const exportados = tc.getExportsOfModule(modulo);

const rel = (f) => relative(RAIZ, f).replace(/\\/g, '/');
const exports = [];
const campos = new Map(); // field name -> Set("Type.field")
const literais = new Map(); // literal value -> Set("Type.field" | "Type")
const anotar = (mapa, chave, onde) => { if (!mapa.has(chave)) mapa.set(chave, new Set()); mapa.get(chave).add(onde); };

function literaisDe(tipo, onde, visto = new Set()) {
  if (!tipo || visto.has(tipo)) return;
  visto.add(tipo);
  if (tipo.isStringLiteral()) anotar(literais, tipo.value, onde);
  else if (tipo.isUnion()) tipo.types.forEach((t) => literaisDe(t, onde, visto));
}
function camposDe(tipo, dono) {
  for (const p of tc.getPropertiesOfType(tipo)) {
    const decl = p.valueDeclaration ?? p.declarations?.[0];
    // only what belongs to kole (not the props inherited from HTML/React)
    if (!decl || !rel(decl.getSourceFile().fileName).startsWith('src/')) continue;
    anotar(campos, p.name, `${dono}.${p.name}`);
    literaisDe(tc.getNonNullableType(tc.getTypeOfSymbolAtLocation(p, decl)), `${dono}.${p.name}`);
  }
}

for (const s of exportados) {
  const alvo = s.flags & ts.SymbolFlags.Alias ? tc.getAliasedSymbol(s) : s;
  const decl = alvo.declarations?.[0];
  const arquivo = decl ? rel(decl.getSourceFile().fileName) : '';
  let tipo = 'valor';
  if (alvo.flags & ts.SymbolFlags.Interface) tipo = 'interface';
  else if (alvo.flags & ts.SymbolFlags.TypeAlias) tipo = 'tipo';
  else if (alvo.flags & ts.SymbolFlags.Function) tipo = /^[A-Z]/.test(s.name) ? 'componente' : 'funcao';
  else if (alvo.flags & ts.SymbolFlags.Variable) tipo = /^[A-Z][a-z]/.test(s.name) ? 'componente' : /^[A-Z_0-9]+$/.test(s.name) ? 'constante' : 'variavel';
  exports.push({ nome: s.name, tipo, arquivo });
  if (tipo === 'interface' || tipo === 'tipo') {
    const t = tc.getDeclaredTypeOfSymbol(alvo);
    literaisDe(t, s.name);
    if (t.isUnion()) t.types.forEach((u) => (u.flags & ts.TypeFlags.Object) && camposDe(u, s.name));
    else if (t.flags & ts.TypeFlags.Object || t.isIntersection()) camposDe(t, s.name);
  }
  if (tipo === 'constante' && decl) {
    const t = tc.getTypeOfSymbolAtLocation(alvo, decl);
    // keys of a configuration object (`{ pequeno: …, medio: … }`); lists don't count
    if (t.flags & ts.TypeFlags.Object && !tc.isArrayType(t) && !tc.isTupleType(t))
      for (const p of tc.getPropertiesOfType(t)) anotar(literais, p.name, `${s.name} (chave)`);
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
})(join(RAIZ, 'src'));
const classes = new Map();
const tokens = new Map();
for (const f of css) {
  const s = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of s.matchAll(/\.(lp-[A-Za-z0-9_-]+)/g)) anotar(classes, m[1], rel(f));
  for (const m of s.matchAll(/(--[A-Za-z0-9-]+)\s*:/g)) anotar(tokens, m[1], rel(f));
}
// classes built in TSX ('lp-' + …) and data-* attributes
const tsx = [];
(function ler(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) ler(p);
    else if (/\.tsx?$/.test(f)) tsx.push(p);
  }
})(join(RAIZ, 'src'));
const dataAttr = new Map();
const classesDinamicas = new Set();
for (const f of tsx) {
  const s = readFileSync(f, 'utf8');
  for (const m of s.matchAll(/['"`](?:data-)([a-z-]+)['"`=]/g)) anotar(dataAttr, `data-${m[1]}`, rel(f));
  for (const m of s.matchAll(/data-([a-z][a-z-]*)=/g)) anotar(dataAttr, `data-${m[1]}`, rel(f));
  for (const m of s.matchAll(/`[^`]*lp-[a-z-]*\$\{[^`]*`/g)) classesDinamicas.add(`${rel(f)}: ${m[0].slice(0, 90)}`);
}

// ---------------------------------------------------------------- arquivos
const arquivos = [];
(function ler(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) { arquivos.push(rel(p) + '/'); ler(p); }
    else arquivos.push(rel(p));
  }
})(join(RAIZ, 'src'));
const pacote = JSON.parse(readFileSync(join(RAIZ, 'package.json'), 'utf8'));

// ---------------------------------------------------------------- palavras
const palavras = new Map();
const quebrar = (n) => n.replace(/^--|^lp-|^data-/, '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2').split(/[\s_-]+/).filter(Boolean).map((p) => p.toLowerCase());
const contar = (n, de) => quebrar(n).forEach((p) => anotar(palavras, p, de));
exports.forEach((e) => contar(e.nome, 'export'));
campos.forEach((_, n) => contar(n, 'campo'));
literais.forEach((_, n) => contar(n, 'literal'));
classes.forEach((_, n) => contar(n, 'classe'));
tokens.forEach((_, n) => contar(n, 'token'));
dataAttr.forEach((_, n) => contar(n, 'data'));

const lista = (m) => Object.fromEntries([...m].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, [...v].sort()]));
writeFileSync(saida, JSON.stringify({
  geradoEm: new Date().toISOString(),
  versao: pacote.version,
  totais: {
    exports: exports.length, campos: campos.size, literais: literais.size, classes: classes.size, tokens: tokens.size,
    dataAttr: dataAttr.size, arquivos: arquivos.length, palavras: palavras.size,
  },
  exports: exports.sort((a, b) => a.nome.localeCompare(b.nome)),
  campos: lista(campos),
  literais: lista(literais),
  classes: lista(classes),
  classesDinamicas: [...classesDinamicas],
  tokens: lista(tokens),
  dataAttr: lista(dataAttr),
  pacote: { exports: Object.keys(pacote.exports ?? {}), chaveArmazenamento: 'lp-preferencias' },
  arquivos,
  palavras: Object.fromEntries([...palavras].sort((a, b) => b[1].size - a[1].size || a[0].localeCompare(b[0])).map(([k, v]) => [k, [...v]])),
}, null, 1));
console.log('inventário:', saida);
