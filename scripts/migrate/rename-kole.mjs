// Renames the library itself for 1.0 (Step 4), from the migracao-1.0.json table.
// "ts" phase: renames declarations and all uses (src, demo, tests) via TypeScript's rename
// (the same as the editor's F2): exports, type fields and literal values.
//   node scripts/migrate/rename-kole.mjs ts [--aplicar]
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';

const ROOT = resolve(new URL('../..', import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));
const ts = createRequire(join(ROOT, 'package.json'))('typescript');
// Null-prototype objects: a lookup like T.exports['toLocaleString'] must not hit Object.prototype.
const T = JSON.parse(readFileSync(join(ROOT, 'migracao/1.0/migracao-1.0.json'), 'utf8'), (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.assign(Object.create(null), v) : v));
const [phase = 'ts', ...rest] = process.argv.slice(2);
const APPLY = rest.includes('--aplicar');
const norm = (f) => resolve(f).replace(/\\/g, '/');
const SRC = norm(join(ROOT, 'src')) + '/';

function service() {
  const cfg = ts.getParsedCommandLineOfConfigFile(join(ROOT, 'tsconfig.json'), {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} });
  const files = cfg.fileNames.map(norm);
  const versions = new Map(files.map((f) => [f, 0]));
  const messages = new Map();
  const host = {
    getScriptFileNames: () => files,
    getScriptVersion: (f) => String(versions.get(norm(f)) ?? 0),
    getScriptSnapshot: (f) => {
      const n = norm(f);
      if (!messages.has(n)) { if (!ts.sys.fileExists(f)) return undefined; messages.set(n, ts.sys.readFile(f)); }
      return ts.ScriptSnapshot.fromString(messages.get(n));
    },
    getCurrentDirectory: () => ROOT,
    getCompilationSettings: () => cfg.options,
    getDefaultLibFileName: (o) => ts.getDefaultLibFilePath(o),
    fileExists: ts.sys.fileExists,
    readFile: ts.sys.readFile,
    readDirectory: ts.sys.readDirectory,
    directoryExists: ts.sys.directoryExists,
    getDirectories: ts.sys.getDirectories,
  };
  return { ls: ts.createLanguageService(host, ts.createDocumentRegistry()), arquivos: files, textos: messages };
}

function tsPhase() {
  const { ls, arquivos: files } = service();
  const program = ls.getProgram();
  const tc = program.getTypeChecker();
  const targets = []; // { file, pos, new, from, kind }

  // a) exports (the name in the declaration, in src)
  const index = program.getSourceFile(norm(join(ROOT, 'src/index.ts')));
  for (const s of tc.getExportsOfModule(tc.getSymbolAtLocation(index))) {
    const next = T.exports[s.name];
    if (!next) continue;
    const target = s.flags & ts.SymbolFlags.Alias ? tc.getAliasedSymbol(s) : s;
    for (const d of target.declarations ?? []) {
      const name = d.name ?? (ts.isVariableDeclaration(d) ? d.name : null);
      if (!name || !norm(d.getSourceFile().fileName).startsWith(SRC)) continue;
      targets.push({ arquivo: norm(d.getSourceFile().fileName), pos: name.getStart(), novo: next, de: s.name, tipo: 'export' });
      break;
    }
  }
  // b) fields of src interfaces and types; c) literal values in src types
  const LITERALS_ONLY = rest.includes('--demo'); // in the demo, only the values (the demo's types that copy kole values)
  for (const sf of program.getSourceFiles()) {
    const arq = norm(sf.fileName);
    if (LITERALS_ONLY ? !(arq.includes('/demo/') && !arq.includes('/node_modules/')) : !arq.startsWith(SRC)) continue;
    (function visitar(n) {
      if (LITERALS_ONLY) {
        if (ts.isLiteralTypeNode(n) && ts.isStringLiteral(n.literal) && T.literais[n.literal.text] && T.literais[n.literal.text] !== n.literal.text)
          targets.push({ arquivo: arq, pos: n.literal.getStart(sf) + 1, novo: T.literais[n.literal.text], de: n.literal.text, tipo: 'literal' });
        ts.forEachChild(n, visitar);
        return;
      }
      if ((ts.isPropertySignature(n) || ts.isMethodSignature(n)) && n.name && (ts.isIdentifier(n.name) || ts.isStringLiteral(n.name))) {
        const name = n.name.text;
        const next = T.campos[name];
        if (next && next !== name) targets.push({ arquivo: arq, pos: n.name.getStart(sf) + (ts.isStringLiteral(n.name) ? 1 : 0), novo: next, de: name, tipo: 'campo' });
      }
      if (ts.isLiteralTypeNode(n) && ts.isStringLiteral(n.literal)) {
        const v = n.literal.text;
        const next = T.literais[v];
        if (next && next !== v) targets.push({ arquivo: arq, pos: n.literal.getStart(sf) + 1, novo: next, de: v, tipo: 'literal' });
      }
      ts.forEachChild(n, visitar);
    })(sf);
  }
  console.log('alvos:', targets.length, Object.entries(targets.reduce((a, x) => ((a[x.tipo] = (a[x.tipo] ?? 0) + 1), a), {})));

  // locations of each rename (prefix/suffix: `{ rotulo }` → `{ label: rotulo }`)
  const edits = new Map(); // file -> Map(start -> {len, text, from})
  const conflicts = [];
  let done = 0;
  for (const a of targets) {
    const locations = ls.findRenameLocations(a.arquivo, a.pos, false, false, { providePrefixAndSuffixTextForRename: true }) ?? [];
    if (!locations.length) conflicts.push(`sem locais: ${a.tipo} ${a.de} (${a.arquivo.slice(SRC.length - 4)})`);
    for (const l of locations) {
      const f = norm(l.fileName);
      if (f.includes('/node_modules/')) continue;
      const text = (l.prefixText ?? '') + a.novo + (l.suffixText ?? '');
      if (!edits.has(f)) edits.set(f, new Map());
      const m = edits.get(f);
      const ja = m.get(l.textSpan.start);
      if (ja && ja.texto !== text) conflicts.push(`${f.slice(ROOT.length)}:${l.textSpan.start} ${ja.de}→${ja.texto} × ${a.de}→${text}`);
      else m.set(l.textSpan.start, { len: l.textSpan.length, texto: text, de: a.de });
    }
    if (++done % 200 === 0) console.log(`  ${done}/${targets.length}`);
  }
  let total = 0;
  for (const [f, m] of edits) {
    let s = readFileSync(f, 'utf8');
    const list = [...m].sort((x, y) => y[0] - x[0]);
    let limit = Infinity;
    for (const [start, e] of list) {
      if (start + e.len > limit) { conflicts.push(`sobreposição ${f.slice(ROOT.length)}:${start}`); continue; }
      s = s.slice(0, start) + e.texto + s.slice(start + e.len);
      limit = start;
      total++;
    }
    if (APPLY) writeFileSync(f, s);
  }
  console.log(`edições: ${total} em ${edits.size} arquivo(s)${APPLY ? ' (gravadas)' : ' (simulação)'}`);
  if (conflicts.length) console.log(`conflitos (${conflicts.length}):\n  ` + conflicts.slice(0, 80).join('\n  '));
}

// "usos" phase: values and keys the rename doesn't reach (`tamanho="pequeno"`, `{ pequeno: … }`
// in a Record, `Pick<X, 'nome'>`). Guide: the type expected there already has the new name and lacks the old one.
function usesPhase() {
  const ARQS_ALVO = (f) => !f.includes('/node_modules/') && (f.startsWith(SRC) || f.includes('/demo/') || f.includes('/tests/'));
  for (let round = 1; round <= 8; round++) {
    const cfg = ts.getParsedCommandLineOfConfigFile(join(ROOT, 'tsconfig.json'), {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} });
    const program = ts.createProgram(cfg.fileNames, cfg.options);
    const tc = program.getTypeChecker();
    const accepts = (type, v) => {
      if (!type) return false;
      const t = tc.getNonNullableType(type);
      const members = t.isUnion() ? t.types : [t];
      return members.some((m) => m.isStringLiteral() && m.value === v);
    };
    const hasProp = (type, name) => {
      if (!type) return false;
      if (tc.getPropertyOfType(type, name)) return true;
      return type.isUnionOrIntersection() && type.types.some((t) => !!tc.getPropertyOfType(t, name));
    };
    const element = (t) => (t ? tc.getIndexTypeOfType(tc.getNonNullableType(t), ts.IndexKind.Number) ?? undefined : undefined);
    const ofSrc = (t) => {
      const s = t && (t.aliasSymbol ?? t.symbol);
      return !!s?.declarations?.some((d) => norm(d.getSourceFile().fileName).startsWith(SRC));
    };
    // the kole type that expects this value, following array, `.map(...)`, parentheses and untyped variable
    function destino(no, seen = new Set()) {
      if (!no || seen.has(no)) return undefined;
      seen.add(no);
      const p = no.parent;
      if (!p) return undefined;
      if (ts.isParenthesizedExpression(p) || ts.isAsExpression(p) || ts.isSatisfiesExpression?.(p) || ts.isNonNullExpression(p)) return destino(p, seen);
      if (ts.isArrayLiteralExpression(p)) return element(destino(p, seen) ?? tc.getContextualType(p));
      if (ts.isSpreadElement(p)) return destino(p, seen);
      if ((ts.isArrowFunction(p) && p.body === no) || ts.isReturnStatement(p)) {
        const fn = ts.isArrowFunction(p) ? p : ts.findAncestor(p, ts.isFunctionLike);
        const cta = fn?.parent;
        if (cta && ts.isCallExpression(cta) && ts.isPropertyAccessExpression(cta.expression) && /^(map|flatMap)$/.test(cta.expression.name.text))
          return element(destino(cta, seen) ?? tc.getContextualType(cta));
        return undefined;
      }
      if (ts.isConditionalExpression(p) && p.condition !== no) return destino(p, seen) ?? tc.getContextualType(p);
      if (ts.isVariableDeclaration(p) && p.initializer === no && !p.type && ts.isIdentifier(p.name)) {
        const sim = tc.getSymbolAtLocation(p.name);
        const sf = no.getSourceFile();
        let found;
        (function procurar(n) {
          if (found) return;
          if (ts.isIdentifier(n) && n !== p.name && n.text === p.name.text && tc.getSymbolAtLocation(n) === sim) {
            const t = destino(n, seen) ?? tc.getContextualType(n);
            if (t && ofSrc(element(t) ?? t)) found = t;
            else if (t && ofSrc(t)) found = t;
          }
          ts.forEachChild(n, procurar);
        })(sf);
        return found;
      }
      const ctx = ts.isExpression(no) ? tc.getContextualType(no) : undefined;
      return ctx && ofSrc(ctx) ? ctx : ctx;
    }
    let total = 0;
    for (const sf of program.getSourceFiles()) {
      const arq = norm(sf.fileName);
      if (!ARQS_ALVO(arq)) continue;
      const ed = [];
      (function visitar(n) {
        // object literal whose type only shows up later (variable, array, .map): keys and values
        if (ts.isObjectLiteralExpression(n)) {
          const ctx = tc.getContextualType(n);
          const dest = destino(n);
          const target = dest && ofSrc(dest) ? dest : dest?.isUnion?.() && dest.types.some(ofSrc) ? dest : undefined;
          if (target && !(ctx && ofSrc(ctx))) {
            for (const pr of n.properties) {
              if (!(ts.isPropertyAssignment(pr) || ts.isShorthandPropertyAssignment(pr)) || !pr.name || !(ts.isIdentifier(pr.name) || ts.isStringLiteral(pr.name))) continue;
              const name = pr.name.text;
              const next = T.campos[name] ?? T.literais[name];
              let key = name;
              if (next && next !== name && hasProp(target, next) && !hasProp(target, name)) {
                const ok = /^[A-Za-z_$][\w$]*$/.test(next);
                ed.push({ ini: pr.name.getStart(sf), fim: pr.name.getEnd(), novo: ts.isShorthandPropertyAssignment(pr) ? `${ok ? next : `'${next}'`}: ${name}` : ok ? next : `'${next}'` });
                key = next;
              }
              if (ts.isPropertyAssignment(pr) && (ts.isStringLiteral(pr.initializer) || ts.isNoSubstitutionTemplateLiteral(pr.initializer))) {
                const v = pr.initializer.text;
                const nv = T.literais[v];
                const prop = tc.getPropertyOfType(target, key) ?? (target.isUnion() ? target.types.map((t) => tc.getPropertyOfType(t, key)).find(Boolean) : undefined);
                if (nv && nv !== v && prop) {
                  const tp = tc.getTypeOfSymbol(prop);
                  if (accepts(tp, nv) && !accepts(tp, v)) {
                    const quotes = pr.initializer.getText(sf)[0];
                    ed.push({ ini: pr.initializer.getStart(sf), fim: pr.initializer.getEnd(), novo: quotes + nv + quotes });
                  }
                }
              }
            }
          }
        }
        // `'grupo' in entrada`: the object already has the new property
        if ((ts.isStringLiteral(n)) && ts.isBinaryExpression(n.parent) && n.parent.left === n && n.parent.operatorToken.kind === ts.SyntaxKind.InKeyword) {
          const next = T.campos[n.text] ?? T.literais[n.text];
          const t = tc.getTypeAtLocation(n.parent.right);
          if (next && next !== n.text && hasProp(t, next) && !hasProp(t, n.text)) {
            const quotes = n.getText(sf)[0];
            ed.push({ ini: n.getStart(sf), fim: n.getEnd(), novo: quotes + next + quotes });
          }
        }
        // comparison and case: the other side is already of the new type
        if ((ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) && T.literais[n.text] && T.literais[n.text] !== n.text) {
          const p = n.parent;
          let other;
          if (ts.isBinaryExpression(p) && [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken, ts.SyntaxKind.EqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsToken].includes(p.operatorToken.kind))
            other = p.left === n ? p.right : p.left;
          else if (ts.isCaseClause(p)) other = p.parent.parent.expression;
          if (other) {
            const t = tc.getTypeAtLocation(other);
            const nv = T.literais[n.text];
            if (accepts(t, nv) && !accepts(t, n.text)) {
              const quotes = n.getText(sf)[0];
              ed.push({ ini: n.getStart(sf), fim: n.getEnd(), novo: quotes + nv + quotes });
            }
          }
        }
        // value: the expected type accepts the new one and not the old one
        if ((ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) && !ts.isLiteralTypeNode(n.parent) && !ts.isImportDeclaration(n.parent) && !ts.isExportDeclaration(n.parent)
          && !(ts.isPropertyAssignment(n.parent) && n.parent.name === n)) {
          const next = T.literais[n.text];
          if (next && next !== n.text) {
            const ctx = tc.getContextualType(n);
            if (ctx && accepts(ctx, next) && !accepts(ctx, n.text)) {
              const quotes = n.getText(sf)[0];
              ed.push({ ini: n.getStart(sf), fim: n.getEnd(), novo: quotes + next + quotes });
            }
          }
        }
        // object key: the expected type has the new property and not the old one
        if ((ts.isPropertyAssignment(n) || ts.isShorthandPropertyAssignment(n) || ts.isMethodDeclaration(n)) && ts.isObjectLiteralExpression(n.parent)
          && n.name && (ts.isIdentifier(n.name) || ts.isStringLiteral(n.name))) {
          const name = n.name.text;
          const next = T.literais[name] ?? T.campos[name];
          if (next && next !== name) {
            const ctx = tc.getContextualType(n.parent);
            if (ctx && hasProp(ctx, next) && !hasProp(ctx, name)) {
              const txt = ts.isShorthandPropertyAssignment(n) ? `${/^[A-Za-z_$][\w$]*$/.test(next) ? next : `'${next}'`}: ${name}` : /^[A-Za-z_$][\w$]*$/.test(next) ? next : `'${next}'`;
              ed.push({ ini: n.name.getStart(sf), fim: n.name.getEnd(), novo: txt });
            }
          }
        }
        // key in a type: Pick<X, 'nome'>, X['nome'], Omit<…>
        if (ts.isLiteralTypeNode(n) && ts.isStringLiteral(n.literal)) {
          const v = n.literal.text;
          const next = T.campos[v];
          let base = null;
          if (ts.isIndexedAccessTypeNode(n.parent)) base = n.parent.objectType;
          else {
            let q = n.parent;
            while (q && ts.isUnionTypeNode(q)) q = q.parent;
            if (q && ts.isTypeReferenceNode(q) && /^(Omit|Pick)$/.test(q.typeName.getText(sf))) base = q.typeArguments?.[0];
          }
          if (next && base) {
            const t = tc.getTypeAtLocation(base);
            if (hasProp(t, next) && !hasProp(t, v)) ed.push({ ini: n.literal.getStart(sf), fim: n.literal.getEnd(), novo: `'${next}'` });
          }
        }
        ts.forEachChild(n, visitar);
      })(sf);
      if (!ed.length) continue;
      let s = sf.getFullText();
      ed.sort((a, b) => b.ini - a.ini);
      let limit = Infinity;
      for (const e of ed) { if (e.fim > limit) continue; s = s.slice(0, e.ini) + e.novo + s.slice(e.fim); limit = e.ini; total++; }
      if (APPLY) writeFileSync(arq, s);
    }
    const errors = ts.getPreEmitDiagnostics(program).filter((d) => d.category === ts.DiagnosticCategory.Error).length;
    console.log(`volta ${round}: ${total} troca(s); erros de tipo antes desta volta: ${errors}`);
    if (!total || !APPLY) break;
  }
}

// "caminhos" phase: one-off renames by path, read from migracao/1.0/caminhos.tsv
// (`file<TAB>Declaration.field.subfield<TAB>new`), via TypeScript's rename.
function pathsPhase() {
  const { ls } = service();
  const program = ls.getProgram();
  const rows = readFileSync(join(ROOT, 'migracao/1.0/caminhos.tsv'), 'utf8').split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#')).map((l) => l.split('\t'));
  const targets = [];
  for (const [rel, pathData, next] of rows) {
    const sf = program.getSourceFile(norm(join(ROOT, rel)));
    if (!sf) { console.log('arquivo não achado:', rel); continue; }
    const [root, ...parts] = pathData.split('.');
    let no = null;
    for (const st of sf.statements) {
      if ((ts.isInterfaceDeclaration(st) || ts.isTypeAliasDeclaration(st)) && st.name.text === root) no = st;
      if (ts.isVariableStatement(st)) for (const d of st.declarationList.declarations) if (ts.isIdentifier(d.name) && d.name.text === root) no = d.initializer;
    }
    const members = (n) => {
      while (n && (ts.isAsExpression(n) || ts.isSatisfiesExpression?.(n) || ts.isParenthesizedExpression(n))) n = n.expression;
      if (!n) return [];
      if (ts.isObjectLiteralExpression(n)) return n.properties;
      if (ts.isInterfaceDeclaration(n)) return n.members;
      if (ts.isTypeAliasDeclaration(n) && ts.isTypeLiteralNode(n.type)) return n.type.members;
      if (ts.isTypeLiteralNode(n)) return n.members;
      return [];
    };
    let target = null;
    for (const [i, share] of parts.entries()) {
      const m = members(no).find((x) => x.name && (x.name.text ?? x.name.getText(sf)) === share);
      if (!m) { target = null; break; }
      if (i === parts.length - 1) target = m;
      else no = m.initializer ?? m.type;
    }
    if (!target) { console.log('caminho não achado:', rel, pathData); continue; }
    targets.push({ arquivo: norm(sf.fileName), pos: target.name.getStart(sf) + (ts.isStringLiteral(target.name) ? 1 : 0), novo: next, de: pathData });
  }
  const edits = new Map();
  for (const a of targets) {
    for (const l of ls.findRenameLocations(a.arquivo, a.pos, false, false, { providePrefixAndSuffixTextForRename: true }) ?? []) {
      const f = norm(l.fileName);
      if (f.includes('/node_modules/')) continue;
      const quotesNeeds = !/^[A-Za-z_$][\w$]*$/.test(a.novo);
      const original = readFileSync(f, 'utf8').slice(l.textSpan.start - 1, l.textSpan.start);
      const quotesInside = original === "'" || original === '"';
      const name = quotesNeeds && !quotesInside ? `'${a.novo}'` : a.novo;
      if (!edits.has(f)) edits.set(f, new Map());
      edits.get(f).set(l.textSpan.start, { len: l.textSpan.length, texto: (l.prefixText ?? '') + name + (l.suffixText ?? '') });
    }
  }
  let total = 0;
  for (const [f, m] of edits) {
    let s = readFileSync(f, 'utf8');
    for (const [start, e] of [...m].sort((x, y) => y[0] - x[0])) { s = s.slice(0, start) + e.texto + s.slice(start + e.len); total++; }
    if (APPLY) writeFileSync(f, s);
  }
  console.log(`caminhos: ${targets.length} alvo(s), ${total} edição(ões)${APPLY ? ' (gravadas)' : ''}`);
}

// "apelidos" phase: the rename with prefix/suffix leaves `New as Old` in imports and exports
// (index.ts exporting `UiProvider as ProvedorUi`). Here the old name goes away for good: renames the
// alias to the new name, with all uses, and cleans up `X as X`.
function aliasesPhase() {
  const reverse = new Map(Object.entries(T.exports).map(([pt, en]) => [pt, en]));
  for (let round = 1; round <= 5; round++) {
    const { ls } = service();
    const program = ls.getProgram();
    const targets = [];
    for (const sf of program.getSourceFiles()) {
      const arq = norm(sf.fileName);
      if (arq.includes('/node_modules/') || !(arq.startsWith(SRC) || arq.includes('/demo/') || arq.includes('/tests/'))) continue;
      (function visitar(n) {
        if ((ts.isImportSpecifier(n) || ts.isExportSpecifier(n)) && n.propertyName && reverse.get(n.name.text) === n.propertyName.text)
          targets.push({ arquivo: arq, pos: n.name.getStart(sf), novo: n.propertyName.text });
        ts.forEachChild(n, visitar);
      })(sf);
    }
    if (!targets.length) break;
    // one per file at a time (positions change after each rename)
    const byFile = new Map();
    for (const a of targets) if (!byFile.has(a.arquivo)) byFile.set(a.arquivo, a);
    const edits = new Map();
    for (const a of targets) {
      for (const l of ls.findRenameLocations(a.arquivo, a.pos, false, false, { providePrefixAndSuffixTextForRename: false }) ?? []) {
        const f = norm(l.fileName);
        if (f.includes('/node_modules/')) continue;
        if (!edits.has(f)) edits.set(f, new Map());
        edits.get(f).set(l.textSpan.start, { len: l.textSpan.length, texto: a.novo });
      }
    }
    let total = 0;
    for (const [f, m] of edits) {
      let s = readFileSync(f, 'utf8');
      for (const [start, e] of [...m].sort((x, y) => y[0] - x[0])) { s = s.slice(0, start) + e.texto + s.slice(start + e.len); total++; }
      // `UiProvider as UiProvider` → `UiProvider`
      s = s.replace(/\b(type\s+)?([A-Za-z_$][\w$]*) as \2\b/g, (_, type = '', n) => `${type}${n}`);
      if (APPLY) writeFileSync(f, s);
    }
    console.log(`volta ${round}: ${targets.length} apelido(s), ${total} edição(ões)`);
    if (!APPLY) break;
  }
}

// "erros" phase (demo and tests only): type errors point to what's missing. Old values quoted in the
// message (`'pri' | 'destaque'` doesn't fit AlertColor) and old keys (`value`/`label` missing in an
// object with `valor`/`rotulo`) are replaced in the error's file; keys via rename (takes the accesses along).
function errorsPhase() {
  const KEY_NEW = (k) => T.campos[k] ?? T.literais[k];
  for (let round = 1; round <= 6; round++) {
    const { ls } = service();
    const program = ls.getProgram();
    const lits = new Map(); // file -> Set(old value)
    const keys = new Map(); // arquivo -> Set(chave antiga)
    const add = (m, f, v) => { if (!m.has(f)) m.set(f, new Set()); m.get(f).add(v); };
    let errors = 0;
    for (const d of ts.getPreEmitDiagnostics(program)) {
      if (!d.file || d.category !== ts.DiagnosticCategory.Error) continue;
      const arq = norm(d.file.fileName);
      if (!(arq.includes('/demo/') || arq.includes('/tests/')) || arq.includes('/node_modules/')) continue;
      errors++;
      const msg = ts.flattenDiagnosticMessageText(d.messageText, '\n');
      // values: the left side of the message (the type that doesn't fit)
      for (const m of msg.matchAll(/(?:Type|types) '([^']*(?:'[^']*)*?)' (?:is not assignable|and)/g))
        for (const v of m[1].matchAll(/"([^"]+)"/g)) if (T.literais[v[1]] && T.literais[v[1]] !== v[1]) add(lits, arq, v[1]);
      // keys: the missing ones (new) × the object's (old)
      const missing = new Set();
      for (const m of msg.matchAll(/missing the following properties from type '[^']*': ([^\n]+)/g)) m[1].split(/,\s*|\s+and\s+/).forEach((x) => missing.add(x.replace(/\.$/, '').trim()));
      for (const m of msg.matchAll(/Property '([^']+)' is missing in type/g)) missing.add(m[1]);
      for (const m of msg.matchAll(/'\(?\{([^']*)\}\)?(?:\[\])*'/g))
        for (const k of m[1].matchAll(/(?:^\s*|;\s*|\{\s*)([A-Za-z_$][\w$]*)\??:/g)) {
          const next = KEY_NEW(k[1]);
          if (next && missing.has(next)) add(keys, arq, k[1]);
        }
      for (const m of msg.matchAll(/and '([A-Za-z_$][\w$]*)' does not exist in type/g)) if (KEY_NEW(m[1])) add(keys, arq, m[1]);
      for (const m of msg.matchAll(/Property '([A-Za-z_$][\w$]*)' does not exist on type/g)) if (KEY_NEW(m[1])) add(keys, arq, m[1]);
    }
    const renameTargets = [];
    const edLits = new Map();
    for (const sf of program.getSourceFiles()) {
      const arq = norm(sf.fileName);
      const L = lits.get(arq);
      const K = keys.get(arq);
      if (!L && !K) continue;
      (function visitar(n) {
        if (L && (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) && L.has(n.text) && !ts.isImportDeclaration(n.parent) && !ts.isLiteralTypeNode(n.parent)
          && !(ts.isPropertyAssignment(n.parent) && n.parent.name === n)
          && !(ts.isCallExpression(n.parent) && /^(t|tx|tc|tp|traduzir)$/.test(n.parent.expression.getText(sf)))) {
          if (!edLits.has(arq)) edLits.set(arq, []);
          const quotes = n.getText(sf)[0];
          edLits.get(arq).push({ ini: n.getStart(sf), fim: n.getEnd(), novo: quotes + T.literais[n.text] + quotes });
        }
        if (K && (ts.isPropertyAssignment(n) || ts.isShorthandPropertyAssignment(n)) && n.name && ts.isIdentifier(n.name) && K.has(n.name.text) && ts.isObjectLiteralExpression(n.parent))
          renameTargets.push({ arquivo: arq, pos: n.name.getStart(sf), novo: KEY_NEW(n.name.text) });
        ts.forEachChild(n, visitar);
      })(sf);
    }
    const edits = new Map();
    for (const a of renameTargets)
      for (const l of ls.findRenameLocations(a.arquivo, a.pos, false, false, { providePrefixAndSuffixTextForRename: true }) ?? []) {
        const f = norm(l.fileName);
        if (f.includes('/node_modules/') || f.startsWith(SRC)) continue; // src is already right
        if (!edits.has(f)) edits.set(f, new Map());
        edits.get(f).set(l.textSpan.start, { len: l.textSpan.length, texto: (l.prefixText ?? '') + a.novo + (l.suffixText ?? '') });
      }
    for (const [f, list] of edLits) {
      if (!edits.has(f)) edits.set(f, new Map());
      for (const e of list) if (!edits.get(f).has(e.ini)) edits.get(f).set(e.ini, { len: e.fim - e.ini, texto: e.novo });
    }
    let total = 0;
    for (const [f, m] of edits) {
      let s = readFileSync(f, 'utf8');
      let limit = Infinity;
      for (const [start, e] of [...m].sort((x, y) => y[0] - x[0])) {
        if (start + e.len > limit) continue;
        s = s.slice(0, start) + e.texto + s.slice(start + e.len);
        limit = start;
        total++;
      }
      if (APPLY) writeFileSync(f, s);
    }
    console.log(`volta ${round}: ${errors} erro(s) na demo; ${total} troca(s)`);
    if (!total || !APPLY) break;
  }
}

// "arquivos" phase: renames src folders and files by the table (git mv) and fixes the imports
// imports across the whole project (src, demo, tests, scripts and configs).
function filesPhase() {
  const { execFileSync } = createRequire(import.meta.url)('node:child_process');
  const { existsSync, readdirSync, statSync, mkdirSync, rmdirSync } = createRequire(import.meta.url)('node:fs');
  const { dirname, relative, extname } = createRequire(import.meta.url)('node:path');
  // old file (absolute) → new (absolute); files only (folders come along)
  const map = new Map();
  for (const [de, dest] of Object.entries(T.arquivos)) {
    if (de.endsWith('/')) continue;
    map.set(norm(join(ROOT, de)), norm(join(ROOT, dest)));
  }
  const next = (abs) => map.get(abs) ?? abs;
  // files that import something (relative)
  const sources = [];
  (function ler(d) {
    for (const f of readdirSync(d)) {
      const p = join(d, f);
      if (['node_modules', 'dist', 'dist-demo', '.git', 'test-results', 'playwright-report'].includes(f)) continue;
      if (statSync(p).isDirectory()) ler(p);
      else if (/\.(tsx?|mjs|css)$/.test(f)) sources.push(norm(p));
    }
  })(ROOT);
  const EXTS = ['', '.ts', '.tsx', '.mjs', '.js', '.css', '/index.ts', '/index.tsx'];
  const resolver = (base, spec) => {
    for (const e of EXTS) { const c = norm(join(dirname(base), spec + e)); if (existsSync(c) && statSync(c).isFile()) return { abs: c, ext: e }; }
    return null;
  };
  const rewrites = new Map();
  let total = 0;
  for (const f of sources) {
    const s = readFileSync(f, 'utf8');
    const fileTarget = next(f);
    const s2 = s.replace(/(from\s+|import\s+|import\(\s*|@import\s+(?:url\()?)(['"])(\.{1,2}\/[^'"?]+)(\?[^'"]*)?\2/g, (whole, pre, quotes, spec, query = '') => {
      const r = resolver(f, spec);
      if (!r) return whole;
      const newTarget = next(r.abs);
      if (newTarget === r.abs && fileTarget === f) return whole;
      // drops the extension/index the original import didn't write
      let pathData = relative(dirname(fileTarget), newTarget).replace(/\\/g, '/');
      if (r.ext) pathData = pathData.slice(0, pathData.length - r.ext.length);
      if (!pathData.startsWith('.')) pathData = './' + pathData;
      if (pathData === spec) return whole;
      total++;
      return `${pre}${quotes}${pathData}${query}${quotes}`;
    });
    if (s2 !== s) rewrites.set(f, s2);
  }
  console.log(`imports corrigidos: ${total} em ${rewrites.size} arquivo(s); arquivos a mover: ${map.size}`);
  if (!APPLY) return;
  for (const [f, s] of rewrites) writeFileSync(f, s);
  // move (git mv) e apaga as pastas antigas vazias
  for (const [de, dest] of map) {
    if (!existsSync(de) || de === dest) continue;
    mkdirSync(dirname(dest), { recursive: true });
    // on Windows, a case-only rename needs an intermediate name
    if (de.toLowerCase() === dest.toLowerCase()) {
      execFileSync('git', ['mv', de, de + '.tmp'], { cwd: ROOT });
      execFileSync('git', ['mv', de + '.tmp', dest], { cwd: ROOT });
    } else execFileSync('git', ['mv', de, dest], { cwd: ROOT });
  }
  (function limpar(d) {
    for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) limpar(p); }
    if (!readdirSync(d).length) rmdirSync(d);
  })(join(ROOT, 'src'));
  console.log('arquivos movidos');
}

// "docs" phase: old names quoted in documentation. Only inside backticks and code blocks
// (README, src JSDoc and comments, demo texts, prop translations).
export function swapInCode(excerpt) {
  let s = excerpt;
  // quoted values that are known prop values: severity="secundario" → "secondary"
  s = s.replace(/(['"])([a-zA-Z][\w-]*)\1/g, (whole, q, v) => (T.literais[v] && T.literais[v] !== v ? `${q}${T.literais[v]}${q}` : whole));
  // identifiers: exports, fields; style files
  s = s.replace(/(?<![\w$.'"-])([A-Za-z_$][\w$]*)(?![\w$])/g, (name) => T.exports[name] ?? (T.campos[name] && T.campos[name] !== name ? T.campos[name] : name));
  s = s.replace(/\.([A-Za-z_$][\w$]*)(?![\w$])/g, (whole, name) => (T.campos[name] && T.campos[name] !== name ? `.${T.campos[name]}` : T.exports[name] ? `.${T.exports[name]}` : whole));
  s = s.replace(/estilos\.css/g, 'styles.css').replace(/(?<![\w-])lp-/g, 'kl-');
  return s;
}
// only what's inside backticks (`…`) and in ```…``` blocks
export const swapDocs = (text) =>
  text.replace(/```[\s\S]*?```|`[^`\n]+`/g, (block) => (block.startsWith('```') ? block.replace(/^(```\w*\n)([\s\S]*)(```)$/, (_, a, b, c) => a + swapInCode(b) + c) : '`' + swapInCode(block.slice(1, -1)) + '`'));

function docsPhase() {
  const { readdirSync, statSync } = createRequire(import.meta.url)('node:fs');
  const targets = [join(ROOT, 'README.md')];
  (function ler(d) {
    for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) ler(p); else if (/\.(tsx?)$/.test(f)) targets.push(p); }
  })(join(ROOT, 'src'));
  (function ler(d) {
    for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) ler(p); else if (/\.(ts)$/.test(f)) targets.push(p); }
  })(join(ROOT, 'demo/i18n'));
  let total = 0;
  for (const f of targets) {
    const s = readFileSync(f, 'utf8');
    let s2;
    if (f.endsWith('.md')) s2 = swapDocs(s);
    else if (f.includes('/demo/i18n/') || f.includes('\\demo\\i18n\\')) {
      // demo texts: inside strings, only what's inside backticks
      s2 = s.replace(/'((?:[^'\\\n]|\\.)*)'/g, (whole, content) => (content.includes('`') ? `'${swapDocs(content)}'` : whole));
    } else {
      // src: comments only
      s2 = s.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (c) => swapDocs(c));
    }
    if (s2 !== s) { total++; if (APPLY) writeFileSync(f, s2); }
  }
  // prop translations: key (JSDoc text) and value go through the same replacement
  for (const arq of ['demo/docs/props.pt-BR.json', 'demo/docs/props.es.json']) {
    const p = join(ROOT, arq);
    const raw = readFileSync(p, 'utf8');
    const nl = raw.includes('\r\n') ? '\r\n' : '\n';
    const obj = JSON.parse(raw);
    const next = Object.fromEntries(Object.entries(obj).map(([k, v]) => [swapDocs(k), swapDocs(v)]));
    if (APPLY) writeFileSync(p, JSON.stringify(next, null, 2).replace(/\n/g, nl) + nl);
  }
  console.log(`docs: ${total} arquivo(s) com nomes antigos citados${APPLY ? ' (gravados)' : ''}`);
}

// "codigo-docs" phase: code snippets stored as text in the documentation pages
// (`codigo={`<Estrutura …>`}`): what the user reads and copies must have the new names.
function docsCodePhase() {
  const { readdirSync, statSync } = createRequire(import.meta.url)('node:fs');
  const files = [];
  (function ler(d) {
    for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) { if (f !== 'examples') ler(p); } else if (/\.tsx?$/.test(f)) files.push(p); }
  })(join(ROOT, 'demo/docs'));
  const codeLooks = (t) => /<[A-Z][A-Za-z]+[\s/>]|@celke\/kole-react|\b(aoMudar|rotulo|severidade|idiomaInicial|ProvedorUi)\b/.test(t);
  let total = 0;
  for (const f of files) {
    const source = readFileSync(f, 'utf8');
    const sf = ts.createSourceFile(f, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const ed = [];
    (function visitar(n) {
      if (ts.isNoSubstitutionTemplateLiteral(n) || (ts.isStringLiteral(n) && !ts.isImportDeclaration(n.parent))) {
        const raw = n.getText(sf).slice(1, -1);
        if (codeLooks(raw)) { const next = swapInCode(raw); if (next !== raw) ed.push({ ini: n.getStart(sf) + 1, fim: n.getEnd() - 1, novo: next }); }
      } else if (ts.isTemplateExpression(n)) {
        const todo = n.getText(sf);
        if (codeLooks(todo)) {
          const parts = [n.head, ...n.templateSpans.map((s) => s.literal)];
          parts.forEach((share, i) => {
            const start = share.getStart(sf) + 1;
            const end = share.getEnd() - (i === parts.length - 1 ? 1 : 2);
            const raw = source.slice(start, end);
            const next = swapInCode(raw);
            if (next !== raw) ed.push({ ini: start, fim: end, novo: next });
          });
        }
      }
      ts.forEachChild(n, visitar);
    })(sf);
    if (!ed.length) continue;
    let s = source;
    for (const e of ed.sort((a, b) => b.ini - a.ini)) s = s.slice(0, e.ini) + e.novo + s.slice(e.fim);
    total += ed.length;
    if (APPLY) writeFileSync(f, s);
  }
  console.log(`código nas docs: ${total} trecho(s)${APPLY ? ' (gravados)' : ''}`);
}

if (phase === 'codigo-docs') docsCodePhase();
if (phase === 'docs') docsPhase();
if (phase === 'arquivos') filesPhase();
if (phase === 'erros') errorsPhase();
if (phase === 'apelidos') aliasesPhase();
if (phase === 'ts') tsPhase();
if (phase === 'caminhos') pathsPhase();
if (phase === 'usos') usesPhase();
