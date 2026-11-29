#!/usr/bin/env node
// kole-migrate: moves an app from @celke/kole-react 0.x (Portuguese API) to
// 1.0 (English API), using the name table (migracao-1.0.json).
//
// Run it in the app's root folder (where its package.json is), with 0.7 still
// installed: it reads the 0.x types to know what really comes from kole (a prop
// `rotulo` on a kole component becomes `label`; a `rotulo` field in the app's
// own data stays as it is). `-p` fetches 1.0 only to run the script, without
// installing it in the app:
//
//   npx -p @celke/kole-react@1 kole-migrate                          # dry run: lists what would change
//   npx -p @celke/kole-react@1 kole-migrate --write                  # applies the changes
//   npx -p @celke/kole-react@1 kole-migrate --report report.json     # also saves a JSON report
//
// Options: [paths…] (default: the current folder), --write, --report <file>,
// --table <migracao-1.0.json>, --quiet.
//
// Order: 1) a clean branch with the app working on 0.7; 2) dry run, then
// --write; 3) fix what is listed under "To check by hand"; 4) only then
// `npm install @celke/kole-react@1`; 5) typecheck and build (TypeScript points
// out what the script can't see, like a value kept in a loose variable).
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PACKAGE = '@celke/kole-react';

// ---------------------------------------------------------------- argumentos
const args = process.argv.slice(2);
const option = (name) => { const i = args.indexOf(name); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
const fileTable = option('--table') ?? [join(HERE, 'migracao-1.0.json'), join(HERE, '../../migracao/1.0/migracao-1.0.json')].find(existsSync);
const fileReport = option('--report');
const SAVE = args.includes('--write');
const QUIET = args.includes('--quiet');
const paths = args.filter((a) => !a.startsWith('--'));
if (!fileTable) { console.error('kole-migrate: migracao-1.0.json not found (use --table).'); process.exit(2); }
const T = JSON.parse(readFileSync(fileTable, 'utf8'));

export function loadTable(t) {
  const kebab = (n) => n.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2').toLowerCase();
  const exports = new Map(Object.entries(t.exports));
  const blade = new Map([...exports].filter(([pt]) => /^[A-Z]/.test(pt)).map(([pt, en]) => [kebab(pt), kebab(en)]));
  return {
    exports,
    campos: new Map(Object.entries(t.campos)),
    literais: new Map(Object.entries(t.literais)),
    classes: new Map(Object.entries(t.classes)),
    tokens: new Map(Object.entries(t.tokens)),
    dataAttr: new Map(Object.entries(t.dataAttr)),
    mensagens: new Map(Object.entries(t.mensagens ?? {})),
    placeholders: new Map(Object.entries(t.placeholders ?? {})),
    estados: new Map(Object.entries(t.estados ?? {})),
    pacote: new Map(Object.entries(t.pacote ?? {})),
    armazenamento: t.prefixo?.armazenamento ?? { de: 'lp-preferencias', para: 'kl-preferences' },
    blade,
    kebab,
  };
}
const TAB = loadTable(T);

// ---------------------------------------------------------------- arquivos
const IGNORE = new Set(['node_modules', '.git', 'dist', 'build', 'vendor', 'coverage', '.next', '.nuxt', 'storage']);
const EXT_TS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.mts', '.cts']);
const EXT_CSS = new Set(['.css', '.scss', '.sass', '.less']);
function listar(target, result = []) {
  const st = statSync(target);
  if (st.isFile()) { result.push(resolve(target)); return result; }
  for (const f of readdirSync(target)) {
    if (IGNORE.has(f) || f.startsWith('.')) continue;
    const p = join(target, f);
    const s = statSync(p);
    if (s.isDirectory()) { if (!(f === 'build' && p.includes(`public${sep}`))) listar(p, result); }
    else if (EXT_TS.has(extname(f)) || EXT_CSS.has(extname(f)) || f.endsWith('.blade.php') || f.endsWith('.html')) result.push(resolve(p));
  }
  return result;
}

// ---------------------------------------------------------------- report
const changes = new Map(); // file -> [{line, from, to, kind}]
const pending = []; // {arquivo, linha, motivo, trecho}
const annotate = (arq, row, de, dest, type) => { if (!changes.has(arq)) changes.set(arq, []); changes.get(arq).push({ linha: row, de, para: dest, tipo: type }); };
const pendente = (arq, row, reason, excerpt) => pending.push({ arquivo: arq, linha: row, motivo: reason, trecho: String(excerpt).slice(0, 120) });
const rowOf = (text, pos) => text.slice(0, pos).split('\n').length;

// ---------------------------------------------------------------- classes and tokens in text
// replaces the `lp-…` classes and `--…` tokens in a piece of text (CSS, className, style)
const RE_CLASSE = /(?<![\w-])lp-[A-Za-z0-9_-]+/g;
function trocarClasses(text, arq, base, dynamicInEnd = false) {
  return text.replace(RE_CLASSE, (cls, pos) => {
    if (cls === TAB.armazenamento.de) return cls; // the browser storage key is handled separately
    let target = cls;
    // ends in `-` or `--`: piece of a built class (`lp-btn--${x}`)
    const open = /-$/.test(cls);
    if (open || (dynamicInEnd && pos + cls.length === text.length)) {
      pendente(arq, rowOf(base.texto, base.pos + pos), 'class built at runtime: rename the base and check the values', cls);
      const withoutEnd = cls.replace(/-+$/, '');
      const matches = TAB.classes.get(withoutEnd);
      if (matches) { const next = matches + cls.slice(withoutEnd.length); annotate(arq, rowOf(base.texto, base.pos + pos), cls, next, 'class'); return next; }
      return cls.replace(/^lp-/, 'kl-');
    }
    const novo = TAB.classes.get(target);
    if (!novo) {
      pendente(arq, rowOf(base.texto, base.pos + pos), 'class with the lp- prefix not found in the table (your own class, or removed)', cls);
      return cls;
    }
    annotate(arq, rowOf(base.texto, base.pos + pos), cls, novo, 'class');
    return novo;
  });
}
// state classes kole adds next to its own (`is-aberto` → `is-open`). Only renamed next to a kole class:
// in CSS, inside the same compound selector (`.lp-menu.is-aberto`); in a string, when it also has a kole class.
let RE_ESTADO = null;
function swapStates(text, arq, base, mode) {
  if (!TAB.estados.size) return text;
  RE_ESTADO ??= new RegExp(`(?<![\\w-])(${[...TAB.estados.keys()].sort((a, b) => b.length - a.length).map((e) => e.replace(/-/g, '\\-')).join('|')})(?![\\w-])`, 'g');
  if (mode === 'string' && !/(?<![\w-])(lp|kl)-/.test(text)) return text;
  return text.replace(RE_ESTADO, (cls, _, pos) => {
    if (mode === 'css') {
      let i = pos, j = pos + cls.length;
      while (i > 0 && !/[\s,{}>+~]/.test(text[i - 1])) i--;
      while (j < text.length && !/[\s,{}>+~]/.test(text[j])) j++;
      if (!/\.(lp|kl)-/.test(text.slice(i, j))) return cls;
    }
    const next = TAB.estados.get(cls);
    annotate(arq, rowOf(base.texto, base.pos + pos), cls, next, 'state class');
    return next;
  });
}
const RE_TOKEN = /(?<![\w-])--[A-Za-z][A-Za-z0-9-]*/g;
function swapTokens(text, arq, base) {
  return text.replace(RE_TOKEN, (tok, pos) => {
    const next = TAB.tokens.get(tok);
    if (!next) return tok;
    annotate(arq, rowOf(base.texto, base.pos + pos), tok, next, 'token');
    return next;
  });
}
function trocarDataAttr(text, arq, base) {
  // selector with a value: [data-cor='ok'] → [data-color='success'] (the component writes the new value)
  const withValue = text.replace(/\[(data-[a-z][a-z-]*)=(['"]?)([A-Za-z0-9-]+)\2\]/g, (whole, attr, q, v, pos) => {
    const novoAttr = TAB.dataAttr.get(attr) ?? attr;
    const valueNew = attr === 'data-theme' ? v : TAB.literais.get(v) ?? v;
    if (novoAttr === attr && valueNew === v) return whole;
    annotate(arq, rowOf(base.texto, base.pos + pos), whole, `[${novoAttr}=${q}${valueNew}${q}]`, 'data-attribute');
    return `[${novoAttr}=${q}${valueNew}${q}]`;
  });
  return withValue.replace(/(?<![\w-])data-[a-z][a-z-]*/g, (attr, pos) => {
    const next = TAB.dataAttr.get(attr);
    if (!next) return attr;
    annotate(arq, rowOf(base.texto, base.pos + pos), attr, next, 'data-attribute');
    return next;
  });
}
function swapPackage(text, arq, base) {
  return text.replace(/@celke\/kole-react\/([\w./-]+)/g, (whole, sub, pos) => {
    const next = TAB.pacote.get(`./${sub}`);
    if (!next || next === `./${sub}`) return whole;
    const dest = `${PACKAGE}/${next.slice(2)}`;
    annotate(arq, rowOf(base.texto, base.pos + pos), whole, dest, 'package file');
    return dest;
  });
}

// ---------------------------------------------------------------- CSS
function cssMigrate(arq, text) {
  const base = { texto: text, pos: 0 };
  let s = swapPackage(text, arq, base);
  s = trocarClasses(s, arq, base);
  s = swapStates(s, arq, base, 'css');
  s = swapTokens(s, arq, base);
  s = trocarDataAttr(s, arq, base);
  return s;
}

// ---------------------------------------------------------------- Blade and HTML
function migrarBlade(arq, text) {
  const base = { texto: text, pos: 0 };
  // <x-kole::botao rotulo="…" :severidade="…"> → <x-kole::button label="…" :severity="…">
  let s = text.replace(/<(\/?)x-kole::([a-z0-9-]+)([^>]*)>/g, (whole, closeGroup, name, attrs, pos) => {
    const nameNew = TAB.blade.get(name) ?? name;
    if (nameNew !== name) annotate(arq, rowOf(text, pos), `x-kole::${name}`, `x-kole::${nameNew}`, 'blade component');
    else if (!closeGroup) pendente(arq, rowOf(text, pos), 'Blade component not in the table: check the kole-laravel 1.0 name', `x-kole::${name}`);
    const novosAttrs = attrs.replace(/(\s)(:?)([a-zA-Z][\w-]*)(=("[^"]*"|'[^']*'))?/g, (a, esp, two, nomeAttr, rest = '', value) => {
      const camel = nomeAttr.replace(/-([a-z])/g, (_, l) => l.toUpperCase());
      const en = TAB.campos.get(camel);
      let result = nomeAttr;
      if (en && !nomeAttr.startsWith('data-') && !nomeAttr.startsWith('aria-')) {
        result = nomeAttr.includes('-') ? TAB.kebab(en) : en;
        annotate(arq, rowOf(text, pos), nomeAttr, result, 'blade attribute');
      }
      // static value (no `:`) that is a known prop value
      if (!two && value) {
        const v = value.slice(1, -1);
        const lit = TAB.literais.get(v);
        if (lit && en) { annotate(arq, rowOf(text, pos), v, lit, 'value'); value = value[0] + lit + value[0]; }
        return `${esp}${two}${result}=${value}`;
      }
      return `${esp}${two}${result}${rest}`;
    });
    return `<${closeGroup}x-kole::${nameNew}${novosAttrs}>`;
  });
  s = swapPackage(s, arq, base);
  s = trocarClasses(s, arq, base);
  s = swapTokens(s, arq, base);
  s = trocarDataAttr(s, arq, base);
  if (s.includes(TAB.armazenamento.de)) {
    pendente(arq, rowOf(s, s.indexOf(TAB.armazenamento.de)), 'inline theme script: generate it again with initialThemeScript() from 1.0', TAB.armazenamento.de);
  }
  return s;
}

// ---------------------------------------------------------------- TypeScript
function tsMigrate(tsFiles, projectRoot) {
  if (!tsFiles.length) return new Map();
  const req = createRequire(join(projectRoot, 'package.json'));
  let ts;
  try { ts = req('typescript'); } catch { ts = createRequire(import.meta.url)('typescript'); }

  const cfgArq = ts.findConfigFile(projectRoot, ts.sys.fileExists, 'tsconfig.json');
  let options = { allowJs: true, jsx: ts.JsxEmit.Preserve, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, target: ts.ScriptTarget.ES2022, skipLibCheck: true, noEmit: true };
  if (cfgArq) {
    const cfg = ts.getParsedCommandLineOfConfigFile(cfgArq, {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} });
    if (cfg) options = { ...cfg.options, allowJs: true, noEmit: true };
  }
  const program = ts.createProgram(tsFiles, options);
  const tc = program.getTypeChecker();

  // where kole's declarations are (the package's dist, or src via `paths`)
  const resolved = ts.resolveModuleName(PACKAGE, tsFiles[0], options, ts.sys).resolvedModule;
  const raizKole = resolved ? dirname(resolve(resolved.resolvedFileName)) : null;
  if (!raizKole) pendente('(project)', 0, `could not resolve ${PACKAGE}: run kole-migrate with the 0.x package installed (only classes, tokens and imports were migrated)`, projectRoot);
  const ehKole = (decl) => !!decl && !!raizKole && resolve(decl.getSourceFile().fileName).startsWith(raizKole);
  const doKole = (sim) => !!sim?.declarations?.some(ehKole);
  const target = (sim) => (sim && sim.flags & ts.SymbolFlags.Alias ? tc.getAliasedSymbol(sim) : sim);

  function propertyOf(type, name) {
    if (!type) return undefined;
    const p = tc.getPropertyOfType(type, name);
    if (p) return p;
    if (type.isUnionOrIntersection()) for (const t of type.types) { const q = propertyOf(t, name); if (q) return q; }
    return undefined;
  }
  // the symbol of the property that a name (object literal, JSX or destructuring) represents
  /** The string sits in a class list (a call like `cx(…)` or a `className`) that also has a kole class. */
  function ehClasseDoKole(no) {
    let p = no.parent;
    while (p && (ts.isBinaryExpression(p) || ts.isConditionalExpression(p) || ts.isParenthesizedExpression(p))) p = p.parent;
    const list = ts.isCallExpression(p) ? p : ts.isArrayLiteralExpression(p) ? p : ts.isJsxExpression(p) ? p.parent : null;
    return !!list && /(?<![\w-])(lp|kl)-/.test(list.getText());
  }

  /** `section.key` (or just `section`) when the symbol is a key of kole's pt-BR dictionary. */
  function messagePath(sim) {
    const d = sim?.declarations?.[0];
    if (!d || !(ts.isPropertySignature(d) || ts.isPropertyAssignment(d))) return null;
    if (!/[\\/]i18n[\\/]pt-BR\.(d\.ts|ts)$/.test(d.getSourceFile().fileName)) return null;
    const name = (x) => x.name.getText().replace(/^['"]|['"]$/g, '');
    const section = d.parent?.parent;
    return section && (ts.isPropertySignature(section) || ts.isPropertyAssignment(section)) ? `${name(section)}.${name(d)}` : name(d);
  }

  function nameSymbol(no) {
    const p = no.parent;
    // JSX attribute: the prop comes from the type expected by the component (the name's symbol is the attribute itself)
    if (ts.isJsxAttribute(p)) return propertyOf(tc.getContextualType(p.parent), p.name.getText());
    if ((ts.isPropertyAssignment(p) || ts.isShorthandPropertyAssignment(p) || ts.isMethodDeclaration(p)) && ts.isObjectLiteralExpression(p.parent)) {
      return propertyOf(tc.getContextualType(p.parent), no.text) ?? tc.getSymbolAtLocation(no);
    }
    if (ts.isBindingElement(p) && ts.isObjectBindingPattern(p.parent)) {
      return propertyOf(tc.getTypeAtLocation(p.parent), (p.propertyName ?? p.name).text);
    }
    if (ts.isPropertyAccessExpression(p) && p.name === no) return tc.getSymbolAtLocation(no);
    if (ts.isPropertySignature(p) || ts.isPropertyDeclaration(p)) return undefined; // the app's declaration
    return undefined;
  }
  // does whoever receives the value (JSX, property, argument) belong to kole?
  function donoEhKole(no) {
    let n = no;
    while (n.parent && (ts.isParenthesizedExpression(n.parent) || ts.isConditionalExpression(n.parent) || ts.isJsxExpression(n.parent) || ts.isAsExpression(n.parent)
      || ts.isArrayLiteralExpression(n.parent) || (ts.isBinaryExpression(n.parent) && [ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.AmpersandAmpersandToken].includes(n.parent.operatorToken.kind)))) n = n.parent;
    const p = n.parent;
    if (!p) return false;
    if (ts.isJsxAttribute(p)) return doKole(nameSymbol(p.name));
    if (ts.isPropertyAssignment(p) && p.initializer === n) return doKole(nameSymbol(p.name));
    if ((ts.isCallExpression(p) || ts.isNewExpression(p)) && p.arguments?.includes(n)) {
      const signature = tc.getResolvedSignature(p);
      return ehKole(signature?.declaration);
    }
    if (ts.isBinaryExpression(p) && [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken].includes(p.operatorToken.kind)) {
      const other = p.left === n ? p.right : p.left;
      const t = tc.getTypeAtLocation(other);
      const sim = t.aliasSymbol ?? t.symbol;
      if (doKole(sim)) return true;
      if (ts.isPropertyAccessExpression(other)) return doKole(tc.getSymbolAtLocation(other.name));
      return false;
    }
    if (ts.isCaseClause(p)) {
      const sw = p.parent.parent;
      const e = sw.expression;
      return ts.isPropertyAccessExpression(e) ? doKole(tc.getSymbolAtLocation(e.name)) : false;
    }
    return false;
  }

  const result = new Map();
  for (const sf of program.getSourceFiles()) {
    const arq = resolve(sf.fileName);
    if (!tsFiles.includes(arq)) continue;
    const text = sf.getFullText();
    const ed = [];
    const swap = (no, next, de, type, start = no.getStart(sf), end = no.getEnd()) => {
      ed.push({ ini: start, fim: end, novo: next });
      annotate(arq, sf.getLineAndCharacterOfPosition(start).line + 1, de, next, type);
    };
    const row = (no) => sf.getLineAndCharacterOfPosition(no.getStart(sf)).line + 1;

    function importedName(id) {
      // identifier that is a kole import without an alias: `import { Botao }` → uses of `Botao`
      const sim = tc.getSymbolAtLocation(id);
      if (!sim || !(sim.flags & ts.SymbolFlags.Alias)) return null;
      const decl = sim.declarations?.[0];
      if (!decl || !ts.isImportSpecifier(decl) || decl.propertyName) return null;
      const mod = decl.parent.parent.parent.moduleSpecifier;
      if (!ts.isStringLiteral(mod) || !mod.text.startsWith(PACKAGE)) return null;
      return TAB.exports.get(decl.name.text) ?? null;
    }

    function visit(n) {
      // import { Botao, type BotaoProps as BP } from '@celke/kole-react'
      if ((ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) && n.moduleSpecifier && ts.isStringLiteral(n.moduleSpecifier) && n.moduleSpecifier.text.startsWith(PACKAGE)) {
        const sub = n.moduleSpecifier.text.slice(PACKAGE.length);
        if (sub) {
          const next = TAB.pacote.get(`.${sub.replace(/\?.*$/, '')}`);
          if (next && next !== `.${sub.replace(/\?.*$/, '')}`) swap(n.moduleSpecifier, `'${PACKAGE}${next.slice(1)}${sub.match(/\?.*$/)?.[0] ?? ''}'`, n.moduleSpecifier.text, 'package file');
        }
        const names = ts.isImportDeclaration(n) ? n.importClause?.namedBindings : n.exportClause;
        if (names && (ts.isNamedImports(names) || ts.isNamedExports(names)))
          for (const el of names.elements) {
            const imported = el.propertyName ?? el.name;
            const next = TAB.exports.get(imported.text);
            if (!next) continue; // name already in English (Card, useToast…)
            swap(imported, next, imported.text, 'import');
          }
        return;
      }
      if (ts.isIdentifier(n)) {
        const p = n.parent;
        // use of an import without an alias (including as a JSX tag and in types)
        if (!ts.isImportSpecifier(p) && !ts.isExportSpecifier(p) && !(ts.isPropertyAccessExpression(p) && p.name === n) && !(ts.isQualifiedName(p) && p.right === n)
          && !ts.isPropertyAssignment(p) && !ts.isJsxAttribute(p) && !(ts.isBindingElement(p) && p.propertyName === n)) {
          const next = importedName(n);
          if (next) { swap(n, next, n.text, 'identifier'); return; }
        }
        // `K.Botao` (import * as K) e `Botao.Algo`
        if ((ts.isPropertyAccessExpression(p) && p.name === n) || (ts.isQualifiedName(p) && p.right === n)) {
          const sim = tc.getSymbolAtLocation(n);
          if (sim && doKole(sim) && sim.parent && sim.parent.flags & ts.SymbolFlags.ValueModule && TAB.exports.has(n.text)) {
            swap(n, TAB.exports.get(n.text), n.text, 'identifier');
            return;
          }
        }
        // text dictionary key (`messages` / `useMessages()`): renamed by its path, section.key
        const isMsgName = ((ts.isPropertyAssignment(p) || ts.isShorthandPropertyAssignment(p)) && p.name === n)
          || (ts.isPropertyAccessExpression(p) && p.name === n)
          || (ts.isBindingElement(p) && (p.propertyName ?? p.name) === n && ts.isObjectBindingPattern(p.parent));
        if (isMsgName && TAB.mensagens.size) {
          const pathData = messagePath(target(nameSymbol(n)));
          if (pathData) {
            const next = TAB.mensagens.get(pathData)?.split('.').pop();
            // the app's own texts: placeholders follow the 1.0 names ({nome} → {name})
            if (ts.isPropertyAssignment(p) && ts.isStringLiteralLike(p.initializer)) {
              const start = p.initializer;
              const before = start.getText(sf);
              const after = before.replace(/\{(\w+)\}/g, (all, k) => (TAB.placeholders.has(k) ? `{${TAB.placeholders.get(k)}}` : all));
              if (after !== before) swap(start, after, before, 'placeholder');
            }
            if (next && next !== n.text) {
              if (ts.isShorthandPropertyAssignment(p) || (ts.isBindingElement(p) && !p.propertyName)) swap(n, `${next}: ${n.text}`, n.text, 'message key');
              else swap(n, next, n.text, 'message key');
            }
            return;
          }
        }
        // kole prop / field: JSX, object literal, access, destructuring
        const fieldNew = TAB.campos.get(n.text);
        if (fieldNew && fieldNew !== n.text) {
          const isFieldName = (ts.isJsxAttribute(p) && p.name === n) || ((ts.isPropertyAssignment(p) || ts.isMethodDeclaration(p)) && p.name === n)
            || ts.isShorthandPropertyAssignment(p) || (ts.isPropertyAccessExpression(p) && p.name === n)
            || (ts.isBindingElement(p) && (p.propertyName ?? p.name) === n && ts.isObjectBindingPattern(p.parent));
          if (isFieldName) {
            const sim = nameSymbol(n);
            if (doKole(target(sim))) {
              if (ts.isShorthandPropertyAssignment(p)) swap(n, `${fieldNew}: ${n.text}`, n.text, 'prop');
              else if (ts.isBindingElement(p) && !p.propertyName) swap(n, `${fieldNew}: ${n.text}`, n.text, 'prop');
              else swap(n, fieldNew, n.text, 'prop');
              return;
            }
          }
        }
      }
      // `el.dataset.cor` / `el.dataset['cor']`: the attribute may be the app's own, so only warn
      if ((ts.isPropertyAccessExpression(n) || ts.isElementAccessExpression(n)) && ts.isPropertyAccessExpression(n.expression) && n.expression.name.text === 'dataset') {
        const key = ts.isPropertyAccessExpression(n) ? n.name.text : ts.isStringLiteralLike(n.argumentExpression) ? n.argumentExpression.text : null;
        const attr = key && `data-${key.replace(/[A-Z]/g, (l) => `-${l.toLowerCase()}`)}`;
        const next = attr && TAB.dataAttr.get(attr);
        if (next) {
          const camel = next.slice(5).replace(/-([a-z])/g, (_, l) => l.toUpperCase());
          pendente(arq, row(n), `dataset key of a kole attribute: ${attr} became ${next} (dataset.${camel}) if the element is kole's`, n.getText(sf));
        }
      }
      // JSX with a kebab name (`data-cor`) and quoted properties
      if (ts.isJsxAttribute(n) && n.name.getText(sf).startsWith('data-')) {
        const name = n.name.getText(sf);
        const next = TAB.dataAttr.get(name);
        if (next) swap(n.name, next, name, 'data-attribute');
      }
      if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
        const p = n.parent;
        const v = n.text;
        // `BotaoProps['rotulo']`, `Omit<BotaoProps, 'rotulo'>`
        if (ts.isLiteralTypeNode(p)) {
          let baseType = null;
          if (ts.isIndexedAccessTypeNode(p.parent)) baseType = p.parent.objectType;
          else {
            let q = p.parent;
            while (q && ts.isUnionTypeNode(q)) q = q.parent;
            if (q && ts.isTypeReferenceNode(q) && /^(Omit|Pick)$/.test(q.typeName.getText(sf))) baseType = q.typeArguments?.[0];
          }
          const next = TAB.campos.get(v);
          if (baseType && next) {
            const t = tc.getTypeAtLocation(baseType);
            if (propertyOf(t, v) && doKole(propertyOf(t, v))) swap(n, `'${next}'`, v, 'prop (type)');
          }
          ts.forEachChild(n, visit);
          return;
        }
        // quoted property name (`{ 'rotulo': … }`, `style={{ '--graf-1': … }}`)
        if ((ts.isPropertyAssignment(p) && p.name === n)) {
          const tok = TAB.tokens.get(v);
          if (tok) { swap(n, `'${tok}'`, v, 'token'); return; }
          const next = TAB.campos.get(v);
          if (next && doKole(nameSymbol(n))) { swap(n, `'${next}'`, v, 'prop'); return; }
          return;
        }
        // browser storage key
        if (v === TAB.armazenamento.de) {
          swap(n, `'${TAB.armazenamento.para}'`, v, 'storage key');
          pendente(arq, row(n), 'saved preferences key: 1.0 reads the old one, but code that reads it directly must use the new one', v);
          return;
        }
        // kole prop value: tamanho="pequeno" → size="small"
        const lit = TAB.literais.get(v);
        if (lit && lit !== v && donoEhKole(n)) {
          const quotes = n.getText(sf)[0];
          swap(n, `${quotes}${lit}${quotes}`, v, 'value');
          return;
        }
        // classes, tokens and data-* inside strings (className, style, selectors)
        if (/(?<![\w-])lp-|--[A-Za-z]|data-[a-z]/.test(v)) {
          if (n.getText(sf).slice(1, -1) !== v) { pendente(arq, row(n), 'string with escapes: rename by hand', v); return; }
          const start = n.getStart(sf) + 1;
          const base = { texto: text, pos: start };
          let s = trocarClasses(v, arq, base);
          s = swapStates(s, arq, base, 'string');
          s = swapTokens(s, arq, base);
          s = trocarDataAttr(s, arq, base);
          s = swapPackage(s, arq, base);
          if (s !== v) ed.push({ ini: start, fim: n.getEnd() - 1, novo: s });
        } else if (TAB.estados.has(v.trim()) && ehClasseDoKole(n)) {
          // `cx('lp-menu', aberto && 'is-aberto')`: a lone state class next to a kole class
          const start = n.getStart(sf) + 1;
          const next = TAB.estados.get(v.trim());
          annotate(arq, row(n), v, next, 'state class');
          ed.push({ ini: start, fim: n.getEnd() - 1, novo: v.replace(v.trim(), next) });
        }
        return;
      }
      if (ts.isTemplateExpression(n)) {
        // fixed parts of the template: `lp-btn lp-btn--${x}` (the part before ${} is dynamic)
        const parts = [n.head, ...n.templateSpans.map((s) => s.literal)];
        parts.forEach((share, i) => {
          const v = share.text;
          if (!/(?<![\w-])lp-|--[A-Za-z]/.test(v)) return;
          const start = share.getStart(sf) + (i === 0 ? 1 : 1);
          const base = { texto: text, pos: start };
          const hasExpressionAfter = i < parts.length - 1;
          let s = trocarClasses(v, arq, base, hasExpressionAfter);
          s = swapTokens(s, arq, base);
          if (s !== v) {
            const textEnd = share.getEnd() - (i === parts.length - 1 ? 1 : 2);
            ed.push({ ini: start, fim: textEnd, novo: s });
          }
        });
        n.templateSpans.forEach((s) => visit(s.expression));
        return;
      }
      ts.forEachChild(n, visit);
    }
    visit(sf);
    if (!ed.length) continue;
    ed.sort((a, b) => b.ini - a.ini);
    let s = text;
    let last = Infinity;
    for (const e of ed) {
      if (e.fim > last) continue; // overlap: the outermost one already applied stays
      s = s.slice(0, e.ini) + e.novo + s.slice(e.fim);
      last = e.ini;
    }
    result.set(arq, s);
  }
  return result;
}

// ---------------------------------------------------------------- principal
export function migrate(targets, { gravar: save = false } = {}) {
  changes.clear();
  pending.length = 0;
  const projectRoot = resolve(targets[0] && statSync(targets[0]).isDirectory() ? targets[0] : process.cwd());
  const files = targets.flatMap((a) => listar(a));
  const ts = files.filter((a) => EXT_TS.has(extname(a)));
  const updated = tsMigrate(ts, projectRoot);
  for (const arq of files) {
    if (EXT_TS.has(extname(arq))) continue;
    const text = readFileSync(arq, 'utf8');
    const next = arq.endsWith('.blade.php') || arq.endsWith('.html') ? migrarBlade(arq, text) : cssMigrate(arq, text);
    if (next !== text) updated.set(arq, next);
  }
  if (save) for (const [arq, text] of updated) writeFileSync(arq, text);
  return { novos: updated, mudancas: changes, pendencias: pending };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const targets = paths.length ? paths : ['.'];
  const { novos: updated } = migrate(targets, { gravar: SAVE });
  const base = resolve(targets[0]);
  const rel = (a) => (a.startsWith('(') ? a : relative(statSync(base).isDirectory() ? base : dirname(base), a).replace(/\\/g, '/'));
  const total = [...changes.values()].reduce((s, l) => s + l.length, 0);
  if (!QUIET) {
    for (const [arq, list] of [...changes].sort()) {
      console.log(`\n${rel(arq)} (${list.length})`);
      for (const m of list.slice(0, 200)) console.log(`  ${String(m.linha).padStart(4)}  ${m.tipo.padEnd(15)} ${m.de} → ${m.para}`);
    }
  }
  console.log(`\nkole-migrate: ${total} change(s) in ${updated.size} file(s)${SAVE ? ' — written' : ' — dry run (use --write to apply)'}.`);
  if (pending.length) {
    console.log(`\nTo check by hand (${pending.length}):`);
    for (const p of pending) console.log(`  ${rel(p.arquivo)}:${p.linha}  ${p.motivo}: ${p.trecho}`);
  }
  if (fileReport) {
    writeFileSync(fileReport, JSON.stringify({
      table: relative(process.cwd(), fileTable), written: SAVE, changes: total,
      files: Object.fromEntries([...changes].map(([a, l]) => [rel(a), l])),
      toCheck: pending.map((p) => ({ ...p, arquivo: rel(p.arquivo) })),
    }, null, 2));
    console.log(`\nReport: ${fileReport}`);
  }
}
