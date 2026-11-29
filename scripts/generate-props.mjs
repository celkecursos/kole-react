// Generates demo/docs/props.generated.json: each component's props, read from the TypeScript types.
//
// For each interface exported by src/index.ts (`XxxProps` becomes the key `Xxx`), records name, type,
// whether it's required, default value (read from the destructuring in the `Xxx` component),
// description (JSDoc) and which interface it came from. Props inherited from React types
// (native HTML attributes) don't go in: they only become a note in `external`.
//
// Usage: node scripts/generate-props.mjs          → rewrites the JSON
//      node scripts/generate-props.mjs --check → fails if the JSON is outdated
import { readFileSync, writeFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import ts from 'typescript';

const ROOT = resolve(import.meta.dirname, '..');
const SRC = resolve(ROOT, 'src');
const EXPENSE = resolve(ROOT, 'demo/docs/props.generated.json');

const srcInside = (file) => resolve(file).startsWith(SRC);
const pathData = (file) => relative(ROOT, file).replace(/\\/g, '/');

const config = ts.getParsedCommandLineOfConfigFile(resolve(ROOT, 'tsconfig.json'), {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} });
const program = ts.createProgram([resolve(SRC, 'index.ts')], config.options);
const checker = program.getTypeChecker();
const index = program.getSourceFile(resolve(SRC, 'index.ts'));

/**
 * Options of a union of literals, in the order they're written, opening
 * src aliases (`ButtonSeverity`, `Severity | 'primary'`). `null` if it isn't one.
 */
function literalsOptions(no) {
  if (ts.isParenthesizedTypeNode(no)) return literalsOptions(no.type);
  if (ts.isLiteralTypeNode(no)) return [no.getText()];
  if (ts.isUnionTypeNode(no)) {
    const parts = no.types.map(literalsOptions);
    return parts.every(Boolean) ? parts.flat() : null;
  }
  if (ts.isTypeReferenceNode(no) && !no.typeArguments) {
    let s = checker.getSymbolAtLocation(no.typeName);
    if (s && s.flags & ts.SymbolFlags.Alias) s = checker.getAliasedSymbol(s);
    const d = s?.declarations?.[0];
    if (d && ts.isTypeAliasDeclaration(d) && srcInside(d.getSourceFile().fileName)) return literalsOptions(d.type);
  }
  return null;
}

/** Type text: a union of literals becomes `'a' | 'b'`; the rest, as written in the code. */
function typeText(prop, decl) {
  if (decl.type) {
    const options = literalsOptions(decl.type);
    if (options) return options.join(' | ');
    return decl.type.getText().replace(/\s+/g, ' ').replace(/\s*\|\s*undefined$/, '');
  }
  return checker.typeToString(checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(prop, decl)));
}

/** Text of an `extends` base, opening a local alias (`InputNativo` → `Omit<InputHTMLAttributes…>`). */
function baseText(t) {
  let s = checker.getSymbolAtLocation(t.expression);
  if (s && s.flags & ts.SymbolFlags.Alias) s = checker.getAliasedSymbol(s);
  const d = s?.declarations?.[0];
  const local = d && ts.isTypeAliasDeclaration(d) && srcInside(d.getSourceFile().fileName);
  const text = local ? d.type.getText() : t.getText();
  return text.replace(/\s+/g, ' ');
}

// Default texts that come from the dictionary: the pt-BR one, read from the source itself.
const PT_BR = (() => {
  const source = readFileSync(resolve(SRC, 'i18n/pt-BR.ts'), 'utf8');
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const module = { exports: {} };
  new Function('module', 'exports', 'require', js)(module, module.exports, () => ({}));
  return module.exports.textosPtBR;
})();
// aliases used in the components for a whole dictionary section
const NICKNAME_SECTION = { TXT: 'calendario', tg: 'grafico', tq: 'quadro', tp: 'periodo' };

/**
 * `t.tabela.rotulo`, `tx.kanban.quadro`, `TXT.vazioMes`… → `'Tabela de dados'`
 * (the pt-BR text, quoted, like a default written in the code); `null` if it's not from the dictionary.
 */
function dictionaryText(expr) {
  const m = /^(\w+)((?:\.\w+)+)$/.exec(expr.trim());
  if (!m) return null;
  const parts = m[2].slice(1).split('.');
  if (NICKNAME_SECTION[m[1]]) parts.unshift(NICKNAME_SECTION[m[1]]);
  const v = parts.reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), PT_BR);
  return typeof v === 'string' ? `'${v}'` : null;
}

/** `{ nome: 'padrão' }` read from `function Xxx({ nome = 'padrão' })` or `forwardRef(function Xxx({ … }))`. */
function componentDefaults(file, name) {
  const defaults = {};
  let found = false;
  const readParameter = (fn) => {
    const p = fn.parameters[0]?.name;
    if (!p || !ts.isObjectBindingPattern(p)) return;
    found = true;
    const body = fn.body?.getText() ?? '';
    for (const el of p.elements) {
      const key = (el.propertyName ?? el.name).getText();
      if (!el.initializer) {
        // language text: `label: rotuloProp` + `const rotulo = rotuloProp ?? t.tabela.rotulo`
        if (!el.propertyName) continue;
        const local = el.name.getText();
        const m = new RegExp(`const \\w+ = ${local} \\?\\? ([\\w.]+);`).exec(body);
        const text = m && dictionaryText(m[1]);
        if (text) defaults[key] = text;
        continue;
      }
      const initial = el.initializer.getText().replace(/\s+/g, ' ');
      defaults[key] = dictionaryText(initial) ?? initial;
    }
  };
  const visit = (no) => {
    if (found) return;
    if ((ts.isFunctionDeclaration(no) || ts.isFunctionExpression(no)) && no.name?.text === name) return readParameter(no);
    if (ts.isVariableDeclaration(no) && no.name.getText() === name && no.initializer) {
      const fn = no.initializer;
      if (ts.isArrowFunction(fn)) return readParameter(fn);
    }
    ts.forEachChild(no, visit);
  };
  visit(file);
  return defaults;
}

const result = {};
const modulo = checker.getSymbolAtLocation(index);
for (let symbol of checker.getExportsOfModule(modulo)) {
  if (symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
  const decl = symbol.declarations?.find(ts.isInterfaceDeclaration);
  if (!decl) continue;

  // XxxProps → key "Xxx" (the component); other interfaces (ToastOptions, Column…) → their own name
  const interfaceNome = decl.name.text;
  const isProps = interfaceNome.endsWith('Props');
  const component = isProps ? interfaceNome.slice(0, -'Props'.length) : interfaceNome;
  if (result[component]) continue;
  const file = decl.getSourceFile();
  const defaults = componentDefaults(file, component);

  // bases from outside src (React/HTML attributes): just the note
  const external = (decl.heritageClauses ?? [])
    .flatMap((h) => h.types)
    .filter((t) => {
      const s = checker.getTypeAtLocation(t.expression).getSymbol() ?? checker.getSymbolAtLocation(t.expression);
      const arq = s?.declarations?.[0]?.getSourceFile().fileName;
      return !arq || !srcInside(arq);
    })
    .map(baseText);

  const props = [];
  for (const prop of checker.getPropertiesOfType(checker.getDeclaredTypeOfSymbol(symbol))) {
    const d = prop.valueDeclaration ?? prop.declarations?.[0];
    if (!d || !srcInside(d.getSourceFile().fileName)) continue;
    const owner = ts.isInterfaceDeclaration(d.parent) ? d.parent.name.text : interfaceNome;
    props.push({
      name: prop.name,
      type: typeText(prop, d),
      required: !(prop.flags & ts.SymbolFlags.Optional),
      ...(defaults[prop.name] !== undefined && { default: defaults[prop.name] }),
      description: ts.displayPartsToString(prop.getDocumentationComment(checker)).replace(/\s*\n\s*/g, ' ').trim(),
      ...(owner !== interfaceNome && { from: owner }),
    });
  }

  result[component] = { interface: interfaceNome, file: pathData(file.fileName), external: external, props };
}

const sorted = Object.fromEntries(Object.entries(result).sort(([a], [b]) => a.localeCompare(b)));
const json = JSON.stringify(sorted, null, 2) + '\n';

// Description translations (demo/docs/props.<language>.json): the key is the English JSDoc text.
// A new or changed JSDoc has no translation (shows in English in the docs) until someone translates it.
const TRANSLATION_LANGUAGES = ['pt-BR', 'es'];
const translationFile = (language) => resolve(ROOT, `demo/docs/props.${language}.json`);
const descriptions = [...new Set(Object.values(sorted).flatMap((e) => e.props.map((p) => p.description).filter(Boolean)))];
function translationsStatus() {
  return TRANSLATION_LANGUAGES.map((language) => {
    let dic = {};
    try {
      dic = JSON.parse(readFileSync(translationFile(language), 'utf8'));
    } catch {
      /* ainda não existe */
    }
    const current = new Set(descriptions);
    return {
      idioma: language,
      dic,
      faltando: descriptions.filter((pt) => !dic[pt]),
      sobrando: Object.keys(dic).filter((pt) => !current.has(pt)),
    };
  });
}
const swatch = (list) => list.slice(0, 5).map((s) => `    · ${s.slice(0, 90)}`).join('\n') + (list.length > 5 ? `\n    … e mais ${list.length - 5}` : '');

if (process.argv.includes('--check')) {
  let current = '';
  try {
    // CRLF from the Windows checkout doesn't count as a difference
    current = readFileSync(EXPENSE, 'utf8').replace(/\r\n/g, '\n');
  } catch {
    /* ainda não existe */
  }
  let failed = false;
  if (current !== json) {
    console.error('demo/docs/props.generated.json está desatualizado: rode `npm run docs:props`.');
    failed = true;
  }
  for (const { idioma: language, faltando: missing, sobrando: extra } of translationsStatus()) {
    if (missing.length) {
      console.error(`props.${language}.json: ${missing.length} descrição(ões) sem tradução:\n${swatch(missing)}`);
      failed = true;
    }
    if (extra.length) {
      console.error(`props.${language}.json: ${extra.length} tradução(ões) de texto que não existe mais (rode \`npm run docs:props\` para limpar):\n${swatch(extra)}`);
      failed = true;
    }
  }
  if (failed) process.exit(1);
  console.log(`props.generated.json em dia (${Object.keys(sorted).length} componentes); traduções pt-BR e es completas (${descriptions.length} descrições).`);
} else {
  writeFileSync(EXPENSE, json);
  console.log(`props.generated.json: ${Object.keys(sorted).length} componentes.`);
  // cleans up translations of texts that left the JSDoc and reports what's left to translate
  for (const { idioma: language, dic, faltando: missing, sobrando: extra } of translationsStatus()) {
    if (extra.length) {
      const clean = Object.fromEntries(descriptions.filter((pt) => dic[pt]).map((pt) => [pt, dic[pt]]));
      writeFileSync(translationFile(language), JSON.stringify(clean, null, 2) + '\n');
      console.log(`props.${language}.json: ${extra.length} tradução(ões) antiga(s) removida(s).`);
    }
    if (missing.length) console.log(`props.${language}.json: ${missing.length} descrição(ões) sem tradução (saem em inglês):\n${swatch(missing)}`);
  }
}
