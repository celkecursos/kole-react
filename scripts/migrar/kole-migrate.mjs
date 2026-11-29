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

const AQUI = dirname(fileURLToPath(import.meta.url));
const PACOTE = '@celke/kole-react';

// ---------------------------------------------------------------- argumentos
const args = process.argv.slice(2);
const opcao = (nome) => { const i = args.indexOf(nome); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
const tabelaArq = opcao('--table') ?? [join(AQUI, 'migracao-1.0.json'), join(AQUI, '../../migracao/1.0/migracao-1.0.json')].find(existsSync);
const relatorioArq = opcao('--report');
const GRAVAR = args.includes('--write');
const QUIETO = args.includes('--quiet');
const caminhos = args.filter((a) => !a.startsWith('--'));
if (!tabelaArq) { console.error('kole-migrate: migracao-1.0.json not found (use --table).'); process.exit(2); }
const T = JSON.parse(readFileSync(tabelaArq, 'utf8'));

export function carregarTabela(t) {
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
const TAB = carregarTabela(T);

// ---------------------------------------------------------------- arquivos
const IGNORAR = new Set(['node_modules', '.git', 'dist', 'build', 'vendor', 'coverage', '.next', '.nuxt', 'storage']);
const EXT_TS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.mts', '.cts']);
const EXT_CSS = new Set(['.css', '.scss', '.sass', '.less']);
function listar(alvo, saida = []) {
  const st = statSync(alvo);
  if (st.isFile()) { saida.push(resolve(alvo)); return saida; }
  for (const f of readdirSync(alvo)) {
    if (IGNORAR.has(f) || f.startsWith('.')) continue;
    const p = join(alvo, f);
    const s = statSync(p);
    if (s.isDirectory()) { if (!(f === 'build' && p.includes(`public${sep}`))) listar(p, saida); }
    else if (EXT_TS.has(extname(f)) || EXT_CSS.has(extname(f)) || f.endsWith('.blade.php') || f.endsWith('.html')) saida.push(resolve(p));
  }
  return saida;
}

// ---------------------------------------------------------------- report
const mudancas = new Map(); // file -> [{line, from, to, kind}]
const pendencias = []; // {arquivo, linha, motivo, trecho}
const anotar = (arq, linha, de, para, tipo) => { if (!mudancas.has(arq)) mudancas.set(arq, []); mudancas.get(arq).push({ linha, de, para, tipo }); };
const pendente = (arq, linha, motivo, trecho) => pendencias.push({ arquivo: arq, linha, motivo, trecho: String(trecho).slice(0, 120) });
const linhaDe = (texto, pos) => texto.slice(0, pos).split('\n').length;

// ---------------------------------------------------------------- classes and tokens in text
// replaces the `lp-…` classes and `--…` tokens in a piece of text (CSS, className, style)
const RE_CLASSE = /(?<![\w-])lp-[A-Za-z0-9_-]+/g;
function trocarClasses(texto, arq, base, dinamicoNoFim = false) {
  return texto.replace(RE_CLASSE, (cls, pos) => {
    if (cls === TAB.armazenamento.de) return cls; // the browser storage key is handled separately
    let alvo = cls;
    // ends in `-` or `--`: piece of a built class (`lp-btn--${x}`)
    const aberto = /-$/.test(cls);
    if (aberto || (dinamicoNoFim && pos + cls.length === texto.length)) {
      pendente(arq, linhaDe(base.texto, base.pos + pos), 'class built at runtime: rename the base and check the values', cls);
      const semFim = cls.replace(/-+$/, '');
      const casa = TAB.classes.get(semFim);
      if (casa) { const novo = casa + cls.slice(semFim.length); anotar(arq, linhaDe(base.texto, base.pos + pos), cls, novo, 'class'); return novo; }
      return cls.replace(/^lp-/, 'kl-');
    }
    const novo = TAB.classes.get(alvo);
    if (!novo) {
      pendente(arq, linhaDe(base.texto, base.pos + pos), 'class with the lp- prefix not found in the table (your own class, or removed)', cls);
      return cls;
    }
    anotar(arq, linhaDe(base.texto, base.pos + pos), cls, novo, 'class');
    return novo;
  });
}
// state classes kole adds next to its own (`is-aberto` → `is-open`). Only renamed next to a kole class:
// in CSS, inside the same compound selector (`.lp-menu.is-aberto`); in a string, when it also has a kole class.
let RE_ESTADO = null;
function trocarEstados(texto, arq, base, modo) {
  if (!TAB.estados.size) return texto;
  RE_ESTADO ??= new RegExp(`(?<![\\w-])(${[...TAB.estados.keys()].sort((a, b) => b.length - a.length).map((e) => e.replace(/-/g, '\\-')).join('|')})(?![\\w-])`, 'g');
  if (modo === 'string' && !/(?<![\w-])(lp|kl)-/.test(texto)) return texto;
  return texto.replace(RE_ESTADO, (cls, _, pos) => {
    if (modo === 'css') {
      let i = pos, j = pos + cls.length;
      while (i > 0 && !/[\s,{}>+~]/.test(texto[i - 1])) i--;
      while (j < texto.length && !/[\s,{}>+~]/.test(texto[j])) j++;
      if (!/\.(lp|kl)-/.test(texto.slice(i, j))) return cls;
    }
    const novo = TAB.estados.get(cls);
    anotar(arq, linhaDe(base.texto, base.pos + pos), cls, novo, 'state class');
    return novo;
  });
}
const RE_TOKEN = /(?<![\w-])--[A-Za-z][A-Za-z0-9-]*/g;
function trocarTokens(texto, arq, base) {
  return texto.replace(RE_TOKEN, (tok, pos) => {
    const novo = TAB.tokens.get(tok);
    if (!novo) return tok;
    anotar(arq, linhaDe(base.texto, base.pos + pos), tok, novo, 'token');
    return novo;
  });
}
function trocarDataAttr(texto, arq, base) {
  // selector with a value: [data-cor='ok'] → [data-color='success'] (the component writes the new value)
  const comValor = texto.replace(/\[(data-[a-z][a-z-]*)=(['"]?)([A-Za-z0-9-]+)\2\]/g, (inteiro, attr, q, v, pos) => {
    const novoAttr = TAB.dataAttr.get(attr) ?? attr;
    const novoValor = attr === 'data-theme' ? v : TAB.literais.get(v) ?? v;
    if (novoAttr === attr && novoValor === v) return inteiro;
    anotar(arq, linhaDe(base.texto, base.pos + pos), inteiro, `[${novoAttr}=${q}${novoValor}${q}]`, 'data-attribute');
    return `[${novoAttr}=${q}${novoValor}${q}]`;
  });
  return comValor.replace(/(?<![\w-])data-[a-z][a-z-]*/g, (attr, pos) => {
    const novo = TAB.dataAttr.get(attr);
    if (!novo) return attr;
    anotar(arq, linhaDe(base.texto, base.pos + pos), attr, novo, 'data-attribute');
    return novo;
  });
}
function trocarPacote(texto, arq, base) {
  return texto.replace(/@celke\/kole-react\/([\w./-]+)/g, (inteiro, sub, pos) => {
    const novo = TAB.pacote.get(`./${sub}`);
    if (!novo || novo === `./${sub}`) return inteiro;
    const para = `${PACOTE}/${novo.slice(2)}`;
    anotar(arq, linhaDe(base.texto, base.pos + pos), inteiro, para, 'package file');
    return para;
  });
}

// ---------------------------------------------------------------- CSS
function migrarCss(arq, texto) {
  const base = { texto, pos: 0 };
  let s = trocarPacote(texto, arq, base);
  s = trocarClasses(s, arq, base);
  s = trocarEstados(s, arq, base, 'css');
  s = trocarTokens(s, arq, base);
  s = trocarDataAttr(s, arq, base);
  return s;
}

// ---------------------------------------------------------------- Blade and HTML
function migrarBlade(arq, texto) {
  const base = { texto, pos: 0 };
  // <x-kole::botao rotulo="…" :severidade="…"> → <x-kole::button label="…" :severity="…">
  let s = texto.replace(/<(\/?)x-kole::([a-z0-9-]+)([^>]*)>/g, (inteiro, fecha, nome, attrs, pos) => {
    const novoNome = TAB.blade.get(nome) ?? nome;
    if (novoNome !== nome) anotar(arq, linhaDe(texto, pos), `x-kole::${nome}`, `x-kole::${novoNome}`, 'blade component');
    else if (!fecha) pendente(arq, linhaDe(texto, pos), 'Blade component not in the table: check the kole-laravel 1.0 name', `x-kole::${nome}`);
    const novosAttrs = attrs.replace(/(\s)(:?)([a-zA-Z][\w-]*)(=("[^"]*"|'[^']*'))?/g, (a, esp, dois, nomeAttr, resto = '', valor) => {
      const camelo = nomeAttr.replace(/-([a-z])/g, (_, l) => l.toUpperCase());
      const en = TAB.campos.get(camelo);
      let saida = nomeAttr;
      if (en && !nomeAttr.startsWith('data-') && !nomeAttr.startsWith('aria-')) {
        saida = nomeAttr.includes('-') ? TAB.kebab(en) : en;
        anotar(arq, linhaDe(texto, pos), nomeAttr, saida, 'blade attribute');
      }
      // static value (no `:`) that is a known prop value
      if (!dois && valor) {
        const v = valor.slice(1, -1);
        const lit = TAB.literais.get(v);
        if (lit && en) { anotar(arq, linhaDe(texto, pos), v, lit, 'value'); valor = valor[0] + lit + valor[0]; }
        return `${esp}${dois}${saida}=${valor}`;
      }
      return `${esp}${dois}${saida}${resto}`;
    });
    return `<${fecha}x-kole::${novoNome}${novosAttrs}>`;
  });
  s = trocarPacote(s, arq, base);
  s = trocarClasses(s, arq, base);
  s = trocarTokens(s, arq, base);
  s = trocarDataAttr(s, arq, base);
  if (s.includes(TAB.armazenamento.de)) {
    pendente(arq, linhaDe(s, s.indexOf(TAB.armazenamento.de)), 'inline theme script: generate it again with initialThemeScript() from 1.0', TAB.armazenamento.de);
  }
  return s;
}

// ---------------------------------------------------------------- TypeScript
function migrarTs(arquivosTs, raizProjeto) {
  if (!arquivosTs.length) return new Map();
  const req = createRequire(join(raizProjeto, 'package.json'));
  let ts;
  try { ts = req('typescript'); } catch { ts = createRequire(import.meta.url)('typescript'); }

  const cfgArq = ts.findConfigFile(raizProjeto, ts.sys.fileExists, 'tsconfig.json');
  let opcoes = { allowJs: true, jsx: ts.JsxEmit.Preserve, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, target: ts.ScriptTarget.ES2022, skipLibCheck: true, noEmit: true };
  if (cfgArq) {
    const cfg = ts.getParsedCommandLineOfConfigFile(cfgArq, {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} });
    if (cfg) opcoes = { ...cfg.options, allowJs: true, noEmit: true };
  }
  const programa = ts.createProgram(arquivosTs, opcoes);
  const tc = programa.getTypeChecker();

  // where kole's declarations are (the package's dist, or src via `paths`)
  const resolvido = ts.resolveModuleName(PACOTE, arquivosTs[0], opcoes, ts.sys).resolvedModule;
  const raizKole = resolvido ? dirname(resolve(resolvido.resolvedFileName)) : null;
  if (!raizKole) pendente('(project)', 0, `could not resolve ${PACOTE}: run kole-migrate with the 0.x package installed (only classes, tokens and imports were migrated)`, raizProjeto);
  const ehKole = (decl) => !!decl && !!raizKole && resolve(decl.getSourceFile().fileName).startsWith(raizKole);
  const doKole = (sim) => !!sim?.declarations?.some(ehKole);
  const alvo = (sim) => (sim && sim.flags & ts.SymbolFlags.Alias ? tc.getAliasedSymbol(sim) : sim);

  function propriedadeDe(tipo, nome) {
    if (!tipo) return undefined;
    const p = tc.getPropertyOfType(tipo, nome);
    if (p) return p;
    if (tipo.isUnionOrIntersection()) for (const t of tipo.types) { const q = propriedadeDe(t, nome); if (q) return q; }
    return undefined;
  }
  // the symbol of the property that a name (object literal, JSX or destructuring) represents
  /** The string sits in a class list (a call like `cx(…)` or a `className`) that also has a kole class. */
  function ehClasseDoKole(no) {
    let p = no.parent;
    while (p && (ts.isBinaryExpression(p) || ts.isConditionalExpression(p) || ts.isParenthesizedExpression(p))) p = p.parent;
    const lista = ts.isCallExpression(p) ? p : ts.isArrayLiteralExpression(p) ? p : ts.isJsxExpression(p) ? p.parent : null;
    return !!lista && /(?<![\w-])(lp|kl)-/.test(lista.getText());
  }

  /** `section.key` (or just `section`) when the symbol is a key of kole's pt-BR dictionary. */
  function caminhoMensagem(sim) {
    const d = sim?.declarations?.[0];
    if (!d || !(ts.isPropertySignature(d) || ts.isPropertyAssignment(d))) return null;
    if (!/[\\/]i18n[\\/]pt-BR\.(d\.ts|ts)$/.test(d.getSourceFile().fileName)) return null;
    const nome = (x) => x.name.getText().replace(/^['"]|['"]$/g, '');
    const secao = d.parent?.parent;
    return secao && (ts.isPropertySignature(secao) || ts.isPropertyAssignment(secao)) ? `${nome(secao)}.${nome(d)}` : nome(d);
  }

  function simboloDoNome(no) {
    const p = no.parent;
    // JSX attribute: the prop comes from the type expected by the component (the name's symbol is the attribute itself)
    if (ts.isJsxAttribute(p)) return propriedadeDe(tc.getContextualType(p.parent), p.name.getText());
    if ((ts.isPropertyAssignment(p) || ts.isShorthandPropertyAssignment(p) || ts.isMethodDeclaration(p)) && ts.isObjectLiteralExpression(p.parent)) {
      return propriedadeDe(tc.getContextualType(p.parent), no.text) ?? tc.getSymbolAtLocation(no);
    }
    if (ts.isBindingElement(p) && ts.isObjectBindingPattern(p.parent)) {
      return propriedadeDe(tc.getTypeAtLocation(p.parent), (p.propertyName ?? p.name).text);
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
    if (ts.isJsxAttribute(p)) return doKole(simboloDoNome(p.name));
    if (ts.isPropertyAssignment(p) && p.initializer === n) return doKole(simboloDoNome(p.name));
    if ((ts.isCallExpression(p) || ts.isNewExpression(p)) && p.arguments?.includes(n)) {
      const assinatura = tc.getResolvedSignature(p);
      return ehKole(assinatura?.declaration);
    }
    if (ts.isBinaryExpression(p) && [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken].includes(p.operatorToken.kind)) {
      const outro = p.left === n ? p.right : p.left;
      const t = tc.getTypeAtLocation(outro);
      const sim = t.aliasSymbol ?? t.symbol;
      if (doKole(sim)) return true;
      if (ts.isPropertyAccessExpression(outro)) return doKole(tc.getSymbolAtLocation(outro.name));
      return false;
    }
    if (ts.isCaseClause(p)) {
      const sw = p.parent.parent;
      const e = sw.expression;
      return ts.isPropertyAccessExpression(e) ? doKole(tc.getSymbolAtLocation(e.name)) : false;
    }
    return false;
  }

  const saida = new Map();
  for (const sf of programa.getSourceFiles()) {
    const arq = resolve(sf.fileName);
    if (!arquivosTs.includes(arq)) continue;
    const texto = sf.getFullText();
    const ed = [];
    const trocar = (no, novo, de, tipo, ini = no.getStart(sf), fim = no.getEnd()) => {
      ed.push({ ini, fim, novo });
      anotar(arq, sf.getLineAndCharacterOfPosition(ini).line + 1, de, novo, tipo);
    };
    const linha = (no) => sf.getLineAndCharacterOfPosition(no.getStart(sf)).line + 1;

    function nomeImportado(id) {
      // identifier that is a kole import without an alias: `import { Botao }` → uses of `Botao`
      const sim = tc.getSymbolAtLocation(id);
      if (!sim || !(sim.flags & ts.SymbolFlags.Alias)) return null;
      const decl = sim.declarations?.[0];
      if (!decl || !ts.isImportSpecifier(decl) || decl.propertyName) return null;
      const mod = decl.parent.parent.parent.moduleSpecifier;
      if (!ts.isStringLiteral(mod) || !mod.text.startsWith(PACOTE)) return null;
      return TAB.exports.get(decl.name.text) ?? null;
    }

    function visitar(n) {
      // import { Botao, type BotaoProps as BP } from '@celke/kole-react'
      if ((ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) && n.moduleSpecifier && ts.isStringLiteral(n.moduleSpecifier) && n.moduleSpecifier.text.startsWith(PACOTE)) {
        const sub = n.moduleSpecifier.text.slice(PACOTE.length);
        if (sub) {
          const novo = TAB.pacote.get(`.${sub.replace(/\?.*$/, '')}`);
          if (novo && novo !== `.${sub.replace(/\?.*$/, '')}`) trocar(n.moduleSpecifier, `'${PACOTE}${novo.slice(1)}${sub.match(/\?.*$/)?.[0] ?? ''}'`, n.moduleSpecifier.text, 'package file');
        }
        const nomes = ts.isImportDeclaration(n) ? n.importClause?.namedBindings : n.exportClause;
        if (nomes && (ts.isNamedImports(nomes) || ts.isNamedExports(nomes)))
          for (const el of nomes.elements) {
            const importado = el.propertyName ?? el.name;
            const novo = TAB.exports.get(importado.text);
            if (!novo) continue; // name already in English (Card, useToast…)
            trocar(importado, novo, importado.text, 'import');
          }
        return;
      }
      if (ts.isIdentifier(n)) {
        const p = n.parent;
        // use of an import without an alias (including as a JSX tag and in types)
        if (!ts.isImportSpecifier(p) && !ts.isExportSpecifier(p) && !(ts.isPropertyAccessExpression(p) && p.name === n) && !(ts.isQualifiedName(p) && p.right === n)
          && !ts.isPropertyAssignment(p) && !ts.isJsxAttribute(p) && !(ts.isBindingElement(p) && p.propertyName === n)) {
          const novo = nomeImportado(n);
          if (novo) { trocar(n, novo, n.text, 'identifier'); return; }
        }
        // `K.Botao` (import * as K) e `Botao.Algo`
        if ((ts.isPropertyAccessExpression(p) && p.name === n) || (ts.isQualifiedName(p) && p.right === n)) {
          const sim = tc.getSymbolAtLocation(n);
          if (sim && doKole(sim) && sim.parent && sim.parent.flags & ts.SymbolFlags.ValueModule && TAB.exports.has(n.text)) {
            trocar(n, TAB.exports.get(n.text), n.text, 'identifier');
            return;
          }
        }
        // text dictionary key (`messages` / `useMessages()`): renamed by its path, section.key
        const ehNomeMsg = ((ts.isPropertyAssignment(p) || ts.isShorthandPropertyAssignment(p)) && p.name === n)
          || (ts.isPropertyAccessExpression(p) && p.name === n)
          || (ts.isBindingElement(p) && (p.propertyName ?? p.name) === n && ts.isObjectBindingPattern(p.parent));
        if (ehNomeMsg && TAB.mensagens.size) {
          const caminho = caminhoMensagem(alvo(simboloDoNome(n)));
          if (caminho) {
            const novo = TAB.mensagens.get(caminho)?.split('.').pop();
            // the app's own texts: placeholders follow the 1.0 names ({nome} → {name})
            if (ts.isPropertyAssignment(p) && ts.isStringLiteralLike(p.initializer)) {
              const ini = p.initializer;
              const antes = ini.getText(sf);
              const depois = antes.replace(/\{(\w+)\}/g, (all, k) => (TAB.placeholders.has(k) ? `{${TAB.placeholders.get(k)}}` : all));
              if (depois !== antes) trocar(ini, depois, antes, 'placeholder');
            }
            if (novo && novo !== n.text) {
              if (ts.isShorthandPropertyAssignment(p) || (ts.isBindingElement(p) && !p.propertyName)) trocar(n, `${novo}: ${n.text}`, n.text, 'message key');
              else trocar(n, novo, n.text, 'message key');
            }
            return;
          }
        }
        // kole prop / field: JSX, object literal, access, destructuring
        const novoCampo = TAB.campos.get(n.text);
        if (novoCampo && novoCampo !== n.text) {
          const ehNomeDeCampo = (ts.isJsxAttribute(p) && p.name === n) || ((ts.isPropertyAssignment(p) || ts.isMethodDeclaration(p)) && p.name === n)
            || ts.isShorthandPropertyAssignment(p) || (ts.isPropertyAccessExpression(p) && p.name === n)
            || (ts.isBindingElement(p) && (p.propertyName ?? p.name) === n && ts.isObjectBindingPattern(p.parent));
          if (ehNomeDeCampo) {
            const sim = simboloDoNome(n);
            if (doKole(alvo(sim))) {
              if (ts.isShorthandPropertyAssignment(p)) trocar(n, `${novoCampo}: ${n.text}`, n.text, 'prop');
              else if (ts.isBindingElement(p) && !p.propertyName) trocar(n, `${novoCampo}: ${n.text}`, n.text, 'prop');
              else trocar(n, novoCampo, n.text, 'prop');
              return;
            }
          }
        }
      }
      // `el.dataset.cor` / `el.dataset['cor']`: the attribute may be the app's own, so only warn
      if ((ts.isPropertyAccessExpression(n) || ts.isElementAccessExpression(n)) && ts.isPropertyAccessExpression(n.expression) && n.expression.name.text === 'dataset') {
        const chave = ts.isPropertyAccessExpression(n) ? n.name.text : ts.isStringLiteralLike(n.argumentExpression) ? n.argumentExpression.text : null;
        const attr = chave && `data-${chave.replace(/[A-Z]/g, (l) => `-${l.toLowerCase()}`)}`;
        const novo = attr && TAB.dataAttr.get(attr);
        if (novo) {
          const camelo = novo.slice(5).replace(/-([a-z])/g, (_, l) => l.toUpperCase());
          pendente(arq, linha(n), `dataset key of a kole attribute: ${attr} became ${novo} (dataset.${camelo}) if the element is kole's`, n.getText(sf));
        }
      }
      // JSX with a kebab name (`data-cor`) and quoted properties
      if (ts.isJsxAttribute(n) && n.name.getText(sf).startsWith('data-')) {
        const nome = n.name.getText(sf);
        const novo = TAB.dataAttr.get(nome);
        if (novo) trocar(n.name, novo, nome, 'data-attribute');
      }
      if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
        const p = n.parent;
        const v = n.text;
        // `BotaoProps['rotulo']`, `Omit<BotaoProps, 'rotulo'>`
        if (ts.isLiteralTypeNode(p)) {
          let tipoBase = null;
          if (ts.isIndexedAccessTypeNode(p.parent)) tipoBase = p.parent.objectType;
          else {
            let q = p.parent;
            while (q && ts.isUnionTypeNode(q)) q = q.parent;
            if (q && ts.isTypeReferenceNode(q) && /^(Omit|Pick)$/.test(q.typeName.getText(sf))) tipoBase = q.typeArguments?.[0];
          }
          const novo = TAB.campos.get(v);
          if (tipoBase && novo) {
            const t = tc.getTypeAtLocation(tipoBase);
            if (propriedadeDe(t, v) && doKole(propriedadeDe(t, v))) trocar(n, `'${novo}'`, v, 'prop (type)');
          }
          ts.forEachChild(n, visitar);
          return;
        }
        // quoted property name (`{ 'rotulo': … }`, `style={{ '--graf-1': … }}`)
        if ((ts.isPropertyAssignment(p) && p.name === n)) {
          const tok = TAB.tokens.get(v);
          if (tok) { trocar(n, `'${tok}'`, v, 'token'); return; }
          const novo = TAB.campos.get(v);
          if (novo && doKole(simboloDoNome(n))) { trocar(n, `'${novo}'`, v, 'prop'); return; }
          return;
        }
        // browser storage key
        if (v === TAB.armazenamento.de) {
          trocar(n, `'${TAB.armazenamento.para}'`, v, 'storage key');
          pendente(arq, linha(n), 'saved preferences key: 1.0 reads the old one, but code that reads it directly must use the new one', v);
          return;
        }
        // kole prop value: tamanho="pequeno" → size="small"
        const lit = TAB.literais.get(v);
        if (lit && lit !== v && donoEhKole(n)) {
          const aspas = n.getText(sf)[0];
          trocar(n, `${aspas}${lit}${aspas}`, v, 'value');
          return;
        }
        // classes, tokens and data-* inside strings (className, style, selectors)
        if (/(?<![\w-])lp-|--[A-Za-z]|data-[a-z]/.test(v)) {
          if (n.getText(sf).slice(1, -1) !== v) { pendente(arq, linha(n), 'string with escapes: rename by hand', v); return; }
          const ini = n.getStart(sf) + 1;
          const base = { texto, pos: ini };
          let s = trocarClasses(v, arq, base);
          s = trocarEstados(s, arq, base, 'string');
          s = trocarTokens(s, arq, base);
          s = trocarDataAttr(s, arq, base);
          s = trocarPacote(s, arq, base);
          if (s !== v) ed.push({ ini, fim: n.getEnd() - 1, novo: s });
        } else if (TAB.estados.has(v.trim()) && ehClasseDoKole(n)) {
          // `cx('lp-menu', aberto && 'is-aberto')`: a lone state class next to a kole class
          const ini = n.getStart(sf) + 1;
          const novo = TAB.estados.get(v.trim());
          anotar(arq, linha(n), v, novo, 'state class');
          ed.push({ ini, fim: n.getEnd() - 1, novo: v.replace(v.trim(), novo) });
        }
        return;
      }
      if (ts.isTemplateExpression(n)) {
        // fixed parts of the template: `lp-btn lp-btn--${x}` (the part before ${} is dynamic)
        const partes = [n.head, ...n.templateSpans.map((s) => s.literal)];
        partes.forEach((parte, i) => {
          const v = parte.text;
          if (!/(?<![\w-])lp-|--[A-Za-z]/.test(v)) return;
          const ini = parte.getStart(sf) + (i === 0 ? 1 : 1);
          const base = { texto, pos: ini };
          const temExpressaoDepois = i < partes.length - 1;
          let s = trocarClasses(v, arq, base, temExpressaoDepois);
          s = trocarTokens(s, arq, base);
          if (s !== v) {
            const fimTexto = parte.getEnd() - (i === partes.length - 1 ? 1 : 2);
            ed.push({ ini, fim: fimTexto, novo: s });
          }
        });
        n.templateSpans.forEach((s) => visitar(s.expression));
        return;
      }
      ts.forEachChild(n, visitar);
    }
    visitar(sf);
    if (!ed.length) continue;
    ed.sort((a, b) => b.ini - a.ini);
    let s = texto;
    let ultimo = Infinity;
    for (const e of ed) {
      if (e.fim > ultimo) continue; // overlap: the outermost one already applied stays
      s = s.slice(0, e.ini) + e.novo + s.slice(e.fim);
      ultimo = e.ini;
    }
    saida.set(arq, s);
  }
  return saida;
}

// ---------------------------------------------------------------- principal
export function migrar(alvos, { gravar = false } = {}) {
  mudancas.clear();
  pendencias.length = 0;
  const raizProjeto = resolve(alvos[0] && statSync(alvos[0]).isDirectory() ? alvos[0] : process.cwd());
  const arquivos = alvos.flatMap((a) => listar(a));
  const ts = arquivos.filter((a) => EXT_TS.has(extname(a)));
  const novos = migrarTs(ts, raizProjeto);
  for (const arq of arquivos) {
    if (EXT_TS.has(extname(arq))) continue;
    const texto = readFileSync(arq, 'utf8');
    const novo = arq.endsWith('.blade.php') || arq.endsWith('.html') ? migrarBlade(arq, texto) : migrarCss(arq, texto);
    if (novo !== texto) novos.set(arq, novo);
  }
  if (gravar) for (const [arq, texto] of novos) writeFileSync(arq, texto);
  return { novos, mudancas, pendencias };
}

const ehPrincipal = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (ehPrincipal) {
  const alvos = caminhos.length ? caminhos : ['.'];
  const { novos } = migrar(alvos, { gravar: GRAVAR });
  const base = resolve(alvos[0]);
  const rel = (a) => (a.startsWith('(') ? a : relative(statSync(base).isDirectory() ? base : dirname(base), a).replace(/\\/g, '/'));
  const total = [...mudancas.values()].reduce((s, l) => s + l.length, 0);
  if (!QUIETO) {
    for (const [arq, lista] of [...mudancas].sort()) {
      console.log(`\n${rel(arq)} (${lista.length})`);
      for (const m of lista.slice(0, 200)) console.log(`  ${String(m.linha).padStart(4)}  ${m.tipo.padEnd(15)} ${m.de} → ${m.para}`);
    }
  }
  console.log(`\nkole-migrate: ${total} change(s) in ${novos.size} file(s)${GRAVAR ? ' — written' : ' — dry run (use --write to apply)'}.`);
  if (pendencias.length) {
    console.log(`\nTo check by hand (${pendencias.length}):`);
    for (const p of pendencias) console.log(`  ${rel(p.arquivo)}:${p.linha}  ${p.motivo}: ${p.trecho}`);
  }
  if (relatorioArq) {
    writeFileSync(relatorioArq, JSON.stringify({
      table: relative(process.cwd(), tabelaArq), written: GRAVAR, changes: total,
      files: Object.fromEntries([...mudancas].map(([a, l]) => [rel(a), l])),
      toCheck: pendencias.map((p) => ({ ...p, arquivo: rel(p.arquivo) })),
    }, null, 2));
    console.log(`\nReport: ${relatorioArq}`);
  }
}
