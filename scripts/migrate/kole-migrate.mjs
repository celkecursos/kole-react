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
//   npx kole-migrate --types --write                                 # second pass, with 1.0 installed
//
// Options: [paths…] (default: the current folder), --write, --report <file>,
// --table <migracao-1.0.json>, --quiet, --types.
//
// Order: 1) a clean branch with the app working on 0.7; 2) dry run, then
// --write; 3) fix what is listed under "To check by hand"; 4) only then
// `npm install @celke/kole-react@1`; 5) `npx kole-migrate --types --write`: with the
// 1.0 types, renames what the app builds on its own and hands to kole later (untyped
// lists, `.map` callbacks, its own union types); 6) typecheck and build.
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
const TYPES = args.includes('--types');
const paths = args.filter((a) => !a.startsWith('--'));
if (!fileTable) { console.error('kole-migrate: migracao-1.0.json not found (use --table).'); process.exit(2); }
const T = JSON.parse(readFileSync(fileTable, 'utf8'));

export function loadTable(t) {
  const kebab = (n) => n.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2').toLowerCase();
  const exports = new Map(Object.entries(t.exports));
  const blade = new Map([...exports].filter(([pt]) => /^[A-Z]/.test(pt)).map(([pt, en]) => [kebab(pt), kebab(en)]));
  // kole-laravel components with no React export (<x-kole::pagina>…)
  for (const [pt, en] of Object.entries(t.blade ?? {})) blade.set(pt, en);
  // names that are already the 1.0 ones (unchanged, or the new names themselves): nothing to check
  const bladeKnown = new Set([...(t.bladeIguais ?? []), ...blade.values()]);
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
    bladeKnown,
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
const pending = []; // {file, line, reason, excerpt}
const annotate = (arq, row, de, dest, type) => { if (!changes.has(arq)) changes.set(arq, []); changes.get(arq).push({ line: row, kind: type, from: de, to: dest }); };
const pendente = (arq, row, reason, excerpt) => pending.push({ file: arq, line: row, reason, excerpt: String(excerpt).slice(0, 120) });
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
/** Props that take kole values (severity, appearance…): their bound expressions get the values renamed too. */
/** Props that take arrays of kole data (environment, items…): their keys are renamed too. */
const ARRAY_PROPS = new Set(['environment', 'brand', 'items', 'extras', 'options', 'intro', 'menu', 'user', 'userMenu', 'notifications', 'devMenu', 'nav']);
const VALUE_PROPS = new Set(['severity', 'appearance', 'format', 'size', 'shadow', 'align', 'position', 'variant', 'tone', 'color', 'iconPosition', 'actionsPosition', 'closeButton', 'separator', 'icons', 'theme', 'density', 'direction']);

/** Renames the named slots that belong to a kole component (the nearest open `<x-…>` is a `<x-kole::…>`). */
function renameSlots(s, arq, original) {
  const slots = new Map(Object.entries(T.bladeSlots ?? {}));
  if (!slots.size) return s;
  const out = [];
  const stack = []; // open <x-…> components: true when it's kole's
  let last = 0;
  const re = /<(\/?)x-(kole::[a-z0-9-]+|slot(?::([a-zA-Z][\w-]*))?|[a-z0-9.:-]+)((?:"[^"]*"|'[^']*'|[^>"'\/]|\/(?!>))*)(\/?)>/g;
  for (let m; (m = re.exec(s)); ) {
    const [whole, closing, tag, slotName, attrs, selfClosing] = m;
    if (tag.startsWith('slot')) {
      if (closing) {
        const en = slotName && slots.get(slotName);
        if (en && stack[stack.length - 1]) { out.push(s.slice(last, m.index), whole.replace(`x-slot:${slotName}`, `x-slot:${en}`)); last = m.index + whole.length; }
        continue;
      }
      if (selfClosing) continue;
      const name = slotName ?? /\sname="([^"]+)"/.exec(attrs)?.[1];
      const en = name && slots.get(name.replace(/-([a-z])/g, (_, l) => l.toUpperCase()));
      if (en && stack[stack.length - 1]) {
        const next = slotName ? whole.replace(`x-slot:${slotName}`, `x-slot:${en}`) : whole.replace(`name="${name}"`, `name="${en}"`);
        out.push(s.slice(last, m.index), next);
        last = m.index + whole.length;
        annotate(arq, rowOf(original, m.index), `x-slot:${name}`, `x-slot:${en}`, 'blade slot');
      }
      continue;
    }
    if (selfClosing) continue;
    if (closing) stack.pop();
    else stack.push(tag.startsWith('kole::'));
  }
  out.push(s.slice(last));
  return out.join('');
}

/**
 * State classes inside a kole component (<td class="is-destaque"> in a <x-kole::tabela>) or next to a
 * kole class: renamed like in kole's own markup.
 */
function renameStatesInsideKole(s, arq, original) {
  if (!TAB.estados.size) return s;
  // ranges of the text inside an open <x-kole::…>
  const ranges = [];
  const stack = [];
  const re = /<(\/?)x-([a-z0-9.:-]+)((?:"[^"]*"|'[^']*'|[^>"'\/]|\/(?!>))*)(\/?)>/g;
  for (let m; (m = re.exec(s)); ) {
    const [whole, closing, tag, , selfClosing] = m;
    if (tag.startsWith('slot')) continue;
    if (selfClosing) continue;
    if (!closing) stack.push({ kole: tag.startsWith('kole::'), start: m.index + whole.length });
    else {
      const open = stack.pop();
      if (open?.kole) ranges.push([open.start, m.index]);
    }
  }
  const inside = (pos) => ranges.some(([a, b]) => pos >= a && pos < b);
  return s.replace(/(\sclass=")([^"]*)(")/g, (whole, pre, value, q, pos) => {
    const tokens = value.split(/(\s+)/);
    const koleClass = tokens.some((c) => /^(lp|kl)-/.test(c));
    if (!koleClass && !inside(pos)) return whole;
    let changed = false;
    const next = tokens.map((c) => {
      const en = TAB.estados.get(c);
      if (!en) return c;
      changed = true;
      annotate(arq, rowOf(original, pos), c, en, 'state class');
      return en;
    }).join('');
    return changed ? pre + next + q : whole;
  });
}

function migrarBlade(arq, text) {
  const base = { texto: text, pos: 0 };
  // <x-kole::botao rotulo="…" :severidade="…"> → <x-kole::button label="…" :severity="…">
  let s = text.replace(/<(\/?)x-kole::([a-z0-9-]+)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g, (whole, closeGroup, name, attrs, pos) => {
    const nameNew = TAB.blade.get(name) ?? name;
    if (nameNew !== name) annotate(arq, rowOf(text, pos), `x-kole::${name}`, `x-kole::${nameNew}`, 'blade component');
    else if (!closeGroup && !TAB.bladeKnown.has(name)) pendente(arq, rowOf(text, pos), 'Blade component not in the table: check the kole-laravel 1.0 name', `x-kole::${name}`);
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
      // arrays handed to kole props: :ambiente="['rotulo' => 'Homologação']" → ['label' => …]
      if (two && value && ARRAY_PROPS.has(TAB.campos.get(camel) ?? camel)) {
        value = value.replace(/'([a-zA-Z]\w*)'(\s*=>)/g, (q, k, arrow) => {
          const key = k === 'rota' ? 'route' : TAB.campos.get(k);
          if (!key) return q;
          annotate(arq, rowOf(text, pos), k, key, 'array key');
          return `'${key}'${arrow}`;
        });
      }
      // bound value of a prop that takes kole values: :severidade="$ativo ? 'ok' : 'neutral'"
      if (two && value && VALUE_PROPS.has(TAB.campos.get(camel) ?? camel)) {
        const next = value.replace(/'([a-z][a-z0-9-]*)'/g, (q, v) => {
          const lit = TAB.literais.get(v);
          if (!lit) return q;
          annotate(arq, rowOf(text, pos), v, lit, 'value');
          return `'${lit}'`;
        });
        return `${esp}${two}${result}=${next}`;
      }
      if (two && value) return `${esp}${two}${result}=${value}`;
      return `${esp}${two}${result}${rest}`;
    });
    return `<${closeGroup}x-kole::${nameNew}${novosAttrs}>`;
  });
  // named slots of a kole component: <x-slot:acoes> / <x-slot name="acoes"> → actions
  s = renameSlots(s, arq, text);
  s = renameStatesInsideKole(s, arq, text);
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
/** The app's TypeScript (or the one next to this script) and the options of its tsconfig.json. */
function loadTs(projectRoot) {
  const req = createRequire(join(projectRoot, 'package.json'));
  let ts;
  try { ts = req('typescript'); } catch { ts = createRequire(import.meta.url)('typescript'); }
  const cfgArq = ts.findConfigFile(projectRoot, ts.sys.fileExists, 'tsconfig.json');
  let fileNames = null;
  let options = { allowJs: true, jsx: ts.JsxEmit.Preserve, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, target: ts.ScriptTarget.ES2022, skipLibCheck: true, noEmit: true };
  if (cfgArq) {
    const cfg = ts.getParsedCommandLineOfConfigFile(cfgArq, {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} });
    if (cfg) { options = { ...cfg.options, allowJs: true, noEmit: true }; fileNames = cfg.fileNames; }
  }
  return { ts, options, fileNames };
}

function tsMigrate(tsFiles, projectRoot) {
  if (!tsFiles.length) return new Map();
  const { ts, options } = loadTs(projectRoot);
  const program = ts.createProgram(tsFiles, options);
  const tc = program.getTypeChecker();

  // where kole's declarations are (the package's dist, or src via `paths`)
  const resolved = ts.resolveModuleName(PACKAGE, tsFiles[0], options, ts.sys).resolvedModule;
  const raizKole = resolved ? dirname(resolve(resolved.resolvedFileName)) : null;
  // only when the app uses kole-react (a Blade-only app, with kole-laravel, has nothing to resolve)
  const usesKole = tsFiles.some((f) => readFileSync(f, 'utf8').includes(PACKAGE));
  if (!raizKole && usesKole) pendente('(project)', 0, `could not resolve ${PACKAGE}: run kole-migrate with the 0.x package installed (only classes, tokens and imports were migrated)`, projectRoot);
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
      // classes and data-* inside a regex (tests: `toHaveClass(/lp-sidebar-expandida/)`)
      if (n.kind === ts.SyntaxKind.RegularExpressionLiteral && /(?<![\w-])lp-|data-lp-/.test(n.text)) {
        const start = n.getStart(sf);
        const base = { texto: text, pos: start };
        let s = trocarClasses(n.text, arq, base);
        s = trocarDataAttr(s, arq, base);
        if (s !== n.text) ed.push({ ini: start, fim: n.getEnd(), novo: s });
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

// ---------------------------------------------------------------- second pass (--types)
// Run AFTER installing 1.0. Reads the typecheck errors and renames, by the table, what the app builds on
// its own and only hands to kole later: keys of objects in untyped constants and `.map` callbacks, reads
// of those keys, string values, and the app's own union types. Values whose type the app doesn't own
// (e.g. a status that comes from the backend) are listed to convert by hand.
function typesFix(tsFiles, projectRoot) {
  const updated = new Map();
  if (!tsFiles.length) return updated;
  const { ts, options, fileNames } = loadTs(projectRoot);
  const norm = (p) => resolve(p);
  // the files the app's tsconfig checks (vite.config.ts and the like stay out)
  if (fileNames) { const cfg = new Set(fileNames.map(norm)); tsFiles = tsFiles.filter((a) => cfg.has(norm(a))); }
  const mine = new Set(tsFiles.map(norm));
  const texts = new Map(); // edited file -> text
  const host = ts.createCompilerHost(options);
  const getSourceFile = host.getSourceFile.bind(host);
  host.getSourceFile = (name, lang, onError, create) => {
    const text = texts.get(norm(name));
    return text !== undefined ? ts.createSourceFile(name, text, lang, true) : getSourceFile(name, lang, onError, create);
  };
  const readFile = host.readFile.bind(host);
  host.readFile = (name) => texts.get(norm(name)) ?? readFile(name);
  const noted = new Set();
  let program;
  for (let round = 0; round < 8; round++) {
    program = ts.createProgram(tsFiles, options, host, program);
    const tc = program.getTypeChecker();
    const edits = new Map(); // file -> Map(start -> edit)
    const isMine = (node) => mine.has(norm(node.getSourceFile().fileName));
    const edit = (node, text, from, kind, start = node.getStart(), end = node.getEnd()) => {
      if (!isMine(node)) return;
      const sf = node.getSourceFile();
      const list = edits.get(sf.fileName) ?? edits.set(sf.fileName, new Map()).get(sf.fileName);
      if (!list.has(start)) list.set(start, { start, end, text, from, kind, line: sf.getLineAndCharacterOfPosition(start).line + 1 });
    };
    const note = (key, file, line, reason, excerpt) => { if (!noted.has(key)) { noted.add(key); pendente(norm(file), line, reason, excerpt); } };
    const literalsOf = (type) => (type ? (type.isUnion() ? type.types : [type]).filter((x) => x.isStringLiteral()).map((x) => x.value) : []);
    const unwrap = (e) => { while (e && (ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isNonNullExpression(e) || (ts.isSatisfiesExpression && ts.isSatisfiesExpression(e)))) e = e.expression; return e; };
    const elementType = (type) => {
      const t = type.isUnion() ? type.types.find((x) => tc.isArrayType(x)) ?? type : type;
      return tc.isArrayType(t) ? tc.getTypeArguments(t)[0] : t;
    };
    const returnsOf = (fn) => {
      if (!ts.isBlock(fn.body)) return [fn.body];
      const out = [];
      (function v(n) { if (ts.isFunctionLike(n) && n !== fn) return; if (ts.isReturnStatement(n) && n.expression) out.push(n.expression); ts.forEachChild(n, v); })(fn.body);
      return out;
    };
    // the app's own function behind an expression (inline, or by name), without a declared return type
    const functionsOf = (e) => {
      e = unwrap(e);
      if (!e) return [];
      if (ts.isArrowFunction(e) || ts.isFunctionExpression(e)) return e.type ? [] : [e];
      if (!ts.isIdentifier(e)) return [];
      const d = declOf(e);
      const fn = d && ts.isVariableDeclaration(d) ? d.initializer : d;
      return fn && (ts.isFunctionDeclaration(fn) || ts.isArrowFunction(fn) || ts.isFunctionExpression(fn)) && !fn.type ? [fn] : [];
    };
    // the app's declaration behind an identifier (untyped const or function), if any
    const declOf = (id) => {
      const sym = tc.getSymbolAtLocation(id);
      const d = sym && (sym.valueDeclaration ?? sym.declarations?.[0]);
      return d && isMine(d) ? d : null;
    };

    // keys of the object literals that `expr` produces, renamed for the type kole expects
    const visited = new Set();
    function rekey(expr, expected, depth = 0) {
      expr = unwrap(expr);
      if (!expr || !expected || depth > 8 || visited.has(expr)) return;
      visited.add(expr);
      if (ts.isArrayLiteralExpression(expr)) { for (const e of expr.elements) rekey(ts.isSpreadElement(e) ? e.expression : e, elementType(expected), depth + 1); return; }
      if (ts.isConditionalExpression(expr)) { rekey(expr.whenTrue, expected, depth + 1); rekey(expr.whenFalse, expected, depth + 1); return; }
      if (ts.isIdentifier(expr)) {
        const d = declOf(expr);
        if (d && ts.isVariableDeclaration(d) && d.initializer && !d.type) rekey(d.initializer, expected, depth + 1);
        return;
      }
      if (ts.isCallExpression(expr)) {
        const callee = expr.expression;
        if (ts.isPropertyAccessExpression(callee) && ['map', 'flatMap'].includes(callee.name.text)) {
          for (const fn of functionsOf(expr.arguments[0])) for (const r of returnsOf(fn)) rekey(r, elementType(expected), depth + 1);
        } else if (ts.isPropertyAccessExpression(callee) && ['filter', 'slice', 'concat', 'sort', 'reverse', 'toSorted'].includes(callee.name.text)) {
          rekey(callee.expression, expected, depth + 1);
        } else {
          for (const fn of functionsOf(callee)) for (const r of returnsOf(fn)) rekey(r, expected, depth + 1);
        }
        return;
      }
      if (!ts.isObjectLiteralExpression(expr)) return;
      const target = expected.isUnion() ? expected.types.find((x) => x.getProperties().length) ?? expected : expected;
      const names = new Set(target.getProperties().map((p) => p.name));
      if (!names.size) return;
      for (const p of expr.properties) {
        if (ts.isSpreadAssignment(p)) { rekey(p.expression, expected, depth + 1); continue; }
        if (!p.name || !(ts.isIdentifier(p.name) || ts.isStringLiteral(p.name))) continue;
        const k = p.name.text;
        let key = k;
        const en = TAB.campos.get(k);
        if (!names.has(k) && en && names.has(en)) {
          key = en;
          edit(p.name, ts.isShorthandPropertyAssignment(p) ? `${en}: ${k}` : en, k, 'key');
        }
        const prop = target.getProperty(key);
        if (prop && ts.isPropertyAssignment(p)) fix(p.initializer, tc.getTypeOfSymbol(prop), depth + 1);
      }
    }

    // a value that should be of `expected`: a string, the app's own union type, or an object/array
    function fix(src, expected, depth = 0) {
      src = unwrap(src);
      if (!src || !expected) return;
      const wanted = literalsOf(expected);
      if (ts.isStringLiteral(src) || ts.isNoSubstitutionTemplateLiteral(src)) {
        const en = TAB.literais.get(src.text);
        if (en && wanted.includes(en) && !wanted.includes(src.text)) edit(src, `'${en}'`, src.text, 'value');
        return;
      }
      if (wanted.length) {
        const own = literalsOf(tc.getTypeAtLocation(src));
        if (!own.length || own.every((v) => wanted.includes(v))) return;
        if (ts.isIdentifier(src)) {
          const d = declOf(src);
          if (d && ts.isVariableDeclaration(d) && d.initializer && !d.type && (ts.isStringLiteral(d.initializer) || ts.isNoSubstitutionTemplateLiteral(d.initializer))) return fix(d.initializer, expected, depth);
        }
        // the app's own union type (`type Tone = 'ok' | 'err'`): rename its members
        const alias = tc.getTypeAtLocation(src).aliasSymbol;
        const decl = alias?.declarations?.[0];
        if (decl && isMine(decl) && ts.isTypeAliasDeclaration(decl)) {
          const changed = [];
          (function v(n) {
            if (ts.isLiteralTypeNode(n) && ts.isStringLiteral(n.literal)) {
              const en = TAB.literais.get(n.literal.text);
              if (en && wanted.includes(en)) { edit(n.literal, `'${en}'`, n.literal.text, 'type value'); changed.push(`${n.literal.text} → ${en}`); }
            }
            ts.forEachChild(n, v);
          })(decl.type);
          const sf = decl.getSourceFile();
          if (changed.length) note(`alias:${alias.name}`, sf.fileName, sf.getLineAndCharacterOfPosition(decl.getStart()).line + 1, `the app's type ${alias.name} changed (${changed.join(', ')}): confirm these values don't come from a backend or database`, decl.getText().slice(0, 120));
          return;
        }
        const sf = src.getSourceFile();
        note(`value:${sf.fileName}:${sf.getLineAndCharacterOfPosition(src.getStart()).line}`, sf.fileName, sf.getLineAndCharacterOfPosition(src.getStart()).line + 1, `value typed outside a named union of the app (${own.join(' | ')}), maybe from a backend: convert it to kole's (${wanted.join(' | ')})`, src.getText());
        return;
      }
      rekey(src, expected, depth);
    }

    // where an error lands: the value and the type kole expects there
    function valueAndTarget(node) {
      const isName = (n) => n.parent && ((ts.isPropertyAssignment(n.parent) || ts.isJsxAttribute(n.parent) || ts.isPropertyAccessExpression(n.parent) || ts.isShorthandPropertyAssignment(n.parent)) && n.parent.name === n);
      for (let n = node; n && !ts.isSourceFile(n); n = n.parent) {
        if (ts.isJsxAttribute(n)) {
          const e = n.initializer && ts.isJsxExpression(n.initializer) ? n.initializer.expression : n.initializer;
          return e ? [e, tc.getContextualType(e)] : null;
        }
        if (ts.isPropertyAssignment(n)) return [n.initializer, tc.getContextualType(n.initializer)];
        if (ts.isExpression(n) && !isName(n) && tc.getContextualType(n)) return [n, tc.getContextualType(n)];
        if (ts.isStatement(n)) return null;
      }
      return null;
    }
    const nodeAt = (sf, pos) => { let found = null; (function v(n) { if (pos >= n.getStart(sf) && pos < n.getEnd()) { found = n; ts.forEachChild(n, v); } })(sf); return found; };

    const diagnostics = program.getSemanticDiagnostics().filter((d) => d.file && mine.has(norm(d.file.fileName)));
    for (const d of diagnostics) {
      const node = nodeAt(d.file, d.start);
      if (!node) continue;
      // `o.valor` / `const { valor } = o` on an object that now has `value`
      if (d.code === 2339) {
        const k = ts.isIdentifier(node) ? node.text : null;
        const en = k && TAB.campos.get(k);
        if (!en) continue;
        if (ts.isPropertyAccessExpression(node.parent) && node.parent.name === node && tc.getTypeAtLocation(node.parent.expression).getProperty(en)) edit(node, en, k, 'read');
        else if (ts.isBindingElement(node.parent) && ts.isObjectBindingPattern(node.parent.parent)) {
          const b = node.parent;
          if (tc.getTypeAtLocation(b.parent).getProperty(en)) edit(b.propertyName ?? b.name, b.propertyName ? en : `${en}: ${k}`, k, 'read');
        }
        continue;
      }
      // `m.state === 'gerando'` / `case 'gerando':` after the type moved to English
      if (d.code === 2367 || d.code === 2678) {
        let n = node;
        while (n && !ts.isBinaryExpression(n) && !ts.isCaseClause(n) && !ts.isSourceFile(n)) n = n.parent;
        if (n && ts.isBinaryExpression(n)) { fix(n.right, tc.getTypeAtLocation(n.left)); fix(n.left, tc.getTypeAtLocation(n.right)); }
        else if (n && ts.isCaseClause(n)) fix(n.expression, tc.getTypeAtLocation(n.parent.parent.expression));
        continue;
      }
      if (![2322, 2345, 2353, 2561, 2739, 2740, 2741, 2820].includes(d.code)) continue;
      const vt = valueAndTarget(node);
      if (vt) fix(vt[0], vt[1]);
    }

    let n = 0;
    for (const [file, list] of edits) {
      let text = texts.get(norm(file)) ?? readFileSync(file, 'utf8');
      for (const e of [...list.values()].sort((a, b) => b.start - a.start)) {
        text = text.slice(0, e.start) + e.text + text.slice(e.end);
        annotate(norm(file), e.line, e.from, e.text.replace(/^'|'$/g, ''), e.kind);
        n++;
      }
      texts.set(norm(file), text);
      updated.set(norm(file), text);
    }
    if (!n) break;
  }
  // whatever the typecheck still reports
  program = ts.createProgram(tsFiles, options, host, program);
  for (const d of program.getSemanticDiagnostics().filter((x) => x.file && mine.has(norm(x.file.fileName)))) {
    const line = d.file.getLineAndCharacterOfPosition(d.start).line + 1;
    const msg = ts.flattenDiagnosticMessageText(d.messageText, ' ').slice(0, 160);
    if (!pending.some((p) => p.file === norm(d.file.fileName) && p.line === line)) pendente(norm(d.file.fileName), line, 'type error left', msg);
  }
  return updated;
}

// ---------------------------------------------------------------- principal
export function migrate(targets, { write: save = false } = {}) {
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
  return { updated, changes, toCheck: pending };
}

/** The kole installed for the app: version, and whether it's 1.0+ (only 1.0 ships dist/migrate). null if not found. */
function installedKole(projectRoot) {
  for (let d = resolve(projectRoot); ; d = dirname(d)) {
    const p = join(d, 'node_modules', PACKAGE);
    if (existsSync(join(p, 'package.json'))) return { version: JSON.parse(readFileSync(join(p, 'package.json'), 'utf8')).version, v1: existsSync(join(p, 'dist', 'migrate')) };
    if (dirname(d) === d) return null;
  }
}

/** Second pass, with 1.0 installed: fixes by the table what the typecheck points out. */
export function migrateTypes(targets, { write: save = false } = {}) {
  changes.clear();
  pending.length = 0;
  const projectRoot = resolve(targets[0] && statSync(targets[0]).isDirectory() ? targets[0] : process.cwd());
  const ts = targets.flatMap((a) => listar(a)).filter((a) => EXT_TS.has(extname(a)));
  const updated = typesFix(ts, projectRoot);
  if (save) for (const [arq, text] of updated) writeFileSync(arq, text);
  return { updated, changes, toCheck: pending };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const targets = paths.length ? paths : ['.'];
  if (TYPES) {
    const k = installedKole(resolve(targets[0]));
    if (k && !k.v1) {
      console.error('kole-migrate --types: ' + PACKAGE + ' ' + k.version + ' is installed; run it after npm install ' + PACKAGE + '@1.');
      process.exit(2);
    }
  }
  const { updated } = (TYPES ? migrateTypes : migrate)(targets, { write: SAVE });
  const base = resolve(targets[0]);
  const rel = (a) => (a.startsWith('(') ? a : relative(statSync(base).isDirectory() ? base : dirname(base), a).replace(/\\/g, '/'));
  const total = [...changes.values()].reduce((s, l) => s + l.length, 0);
  if (!QUIET) {
    for (const [arq, list] of [...changes].sort()) {
      console.log(`\n${rel(arq)} (${list.length})`);
      for (const m of list.slice(0, 200)) console.log(`  ${String(m.line).padStart(4)}  ${m.kind.padEnd(15)} ${m.from} → ${m.to}`);
    }
  }
  console.log(`\nkole-migrate: ${total} change(s) in ${updated.size} file(s)${SAVE ? ' — written' : ' — dry run (use --write to apply)'}.`);
  if (pending.length) {
    console.log(`\nTo check by hand (${pending.length}):`);
    for (const p of pending) console.log(`  ${rel(p.file)}:${p.line}  ${p.reason}: ${p.excerpt}`);
  }
  if (fileReport) {
    writeFileSync(fileReport, JSON.stringify({
      table: relative(process.cwd(), fileTable), written: SAVE, changes: total,
      files: Object.fromEntries([...changes].map(([a, l]) => [rel(a), l])),
      toCheck: pending.map((p) => ({ ...p, file: rel(p.file) })),
    }, null, 2));
    console.log(`\nReport: ${fileReport}`);
  }
}
