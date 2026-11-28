// Renomeia a própria biblioteca para a 1.0 (Etapa 4), a partir da tabela migracao-1.0.json.
// Fase "ts": renomeia declarações e todos os usos (src, demo, testes) pelo renomear do TypeScript
// (o mesmo do F2 do editor): exports, campos de tipos e valores literais.
//   node scripts/migrar/renomear-kole.mjs ts [--aplicar]
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';

const RAIZ = resolve(new URL('../..', import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));
const ts = createRequire(join(RAIZ, 'package.json'))('typescript');
// Null-prototype objects: a lookup like T.exports['toLocaleString'] must not hit Object.prototype.
const T = JSON.parse(readFileSync(join(RAIZ, 'migracao/1.0/migracao-1.0.json'), 'utf8'), (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.assign(Object.create(null), v) : v));
const [fase = 'ts', ...resto] = process.argv.slice(2);
const APLICAR = resto.includes('--aplicar');
const norm = (f) => resolve(f).replace(/\\/g, '/');
const SRC = norm(join(RAIZ, 'src')) + '/';

function servico() {
  const cfg = ts.getParsedCommandLineOfConfigFile(join(RAIZ, 'tsconfig.json'), {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} });
  const arquivos = cfg.fileNames.map(norm);
  const versoes = new Map(arquivos.map((f) => [f, 0]));
  const textos = new Map();
  const host = {
    getScriptFileNames: () => arquivos,
    getScriptVersion: (f) => String(versoes.get(norm(f)) ?? 0),
    getScriptSnapshot: (f) => {
      const n = norm(f);
      if (!textos.has(n)) { if (!ts.sys.fileExists(f)) return undefined; textos.set(n, ts.sys.readFile(f)); }
      return ts.ScriptSnapshot.fromString(textos.get(n));
    },
    getCurrentDirectory: () => RAIZ,
    getCompilationSettings: () => cfg.options,
    getDefaultLibFileName: (o) => ts.getDefaultLibFilePath(o),
    fileExists: ts.sys.fileExists,
    readFile: ts.sys.readFile,
    readDirectory: ts.sys.readDirectory,
    directoryExists: ts.sys.directoryExists,
    getDirectories: ts.sys.getDirectories,
  };
  return { ls: ts.createLanguageService(host, ts.createDocumentRegistry()), arquivos, textos };
}

function faseTs() {
  const { ls, arquivos } = servico();
  const programa = ls.getProgram();
  const tc = programa.getTypeChecker();
  const alvos = []; // { arquivo, pos, novo, de, tipo }

  // a) exports (o nome na declaração, no src)
  const indice = programa.getSourceFile(norm(join(RAIZ, 'src/index.ts')));
  for (const s of tc.getExportsOfModule(tc.getSymbolAtLocation(indice))) {
    const novo = T.exports[s.name];
    if (!novo) continue;
    const alvo = s.flags & ts.SymbolFlags.Alias ? tc.getAliasedSymbol(s) : s;
    for (const d of alvo.declarations ?? []) {
      const nome = d.name ?? (ts.isVariableDeclaration(d) ? d.name : null);
      if (!nome || !norm(d.getSourceFile().fileName).startsWith(SRC)) continue;
      alvos.push({ arquivo: norm(d.getSourceFile().fileName), pos: nome.getStart(), novo, de: s.name, tipo: 'export' });
      break;
    }
  }
  // b) campos de interfaces e tipos do src; c) valores literais nos tipos do src
  const SO_LITERAIS = resto.includes('--demo'); // na demo, só os valores (os tipos da demo que copiam valores do kole)
  for (const sf of programa.getSourceFiles()) {
    const arq = norm(sf.fileName);
    if (SO_LITERAIS ? !(arq.includes('/demo/') && !arq.includes('/node_modules/')) : !arq.startsWith(SRC)) continue;
    (function visitar(n) {
      if (SO_LITERAIS) {
        if (ts.isLiteralTypeNode(n) && ts.isStringLiteral(n.literal) && T.literais[n.literal.text] && T.literais[n.literal.text] !== n.literal.text)
          alvos.push({ arquivo: arq, pos: n.literal.getStart(sf) + 1, novo: T.literais[n.literal.text], de: n.literal.text, tipo: 'literal' });
        ts.forEachChild(n, visitar);
        return;
      }
      if ((ts.isPropertySignature(n) || ts.isMethodSignature(n)) && n.name && (ts.isIdentifier(n.name) || ts.isStringLiteral(n.name))) {
        const nome = n.name.text;
        const novo = T.campos[nome];
        if (novo && novo !== nome) alvos.push({ arquivo: arq, pos: n.name.getStart(sf) + (ts.isStringLiteral(n.name) ? 1 : 0), novo, de: nome, tipo: 'campo' });
      }
      if (ts.isLiteralTypeNode(n) && ts.isStringLiteral(n.literal)) {
        const v = n.literal.text;
        const novo = T.literais[v];
        if (novo && novo !== v) alvos.push({ arquivo: arq, pos: n.literal.getStart(sf) + 1, novo, de: v, tipo: 'literal' });
      }
      ts.forEachChild(n, visitar);
    })(sf);
  }
  console.log('alvos:', alvos.length, Object.entries(alvos.reduce((a, x) => ((a[x.tipo] = (a[x.tipo] ?? 0) + 1), a), {})));

  // locais de cada renomeação (prefixo/sufixo: `{ rotulo }` → `{ label: rotulo }`)
  const edicoes = new Map(); // arquivo -> Map(start -> {len, texto, de})
  const conflitos = [];
  let feitos = 0;
  for (const a of alvos) {
    const locais = ls.findRenameLocations(a.arquivo, a.pos, false, false, { providePrefixAndSuffixTextForRename: true }) ?? [];
    if (!locais.length) conflitos.push(`sem locais: ${a.tipo} ${a.de} (${a.arquivo.slice(SRC.length - 4)})`);
    for (const l of locais) {
      const f = norm(l.fileName);
      if (f.includes('/node_modules/')) continue;
      const texto = (l.prefixText ?? '') + a.novo + (l.suffixText ?? '');
      if (!edicoes.has(f)) edicoes.set(f, new Map());
      const m = edicoes.get(f);
      const ja = m.get(l.textSpan.start);
      if (ja && ja.texto !== texto) conflitos.push(`${f.slice(RAIZ.length)}:${l.textSpan.start} ${ja.de}→${ja.texto} × ${a.de}→${texto}`);
      else m.set(l.textSpan.start, { len: l.textSpan.length, texto, de: a.de });
    }
    if (++feitos % 200 === 0) console.log(`  ${feitos}/${alvos.length}`);
  }
  let total = 0;
  for (const [f, m] of edicoes) {
    let s = readFileSync(f, 'utf8');
    const lista = [...m].sort((x, y) => y[0] - x[0]);
    let limite = Infinity;
    for (const [ini, e] of lista) {
      if (ini + e.len > limite) { conflitos.push(`sobreposição ${f.slice(RAIZ.length)}:${ini}`); continue; }
      s = s.slice(0, ini) + e.texto + s.slice(ini + e.len);
      limite = ini;
      total++;
    }
    if (APLICAR) writeFileSync(f, s);
  }
  console.log(`edições: ${total} em ${edicoes.size} arquivo(s)${APLICAR ? ' (gravadas)' : ' (simulação)'}`);
  if (conflitos.length) console.log(`conflitos (${conflitos.length}):\n  ` + conflitos.slice(0, 80).join('\n  '));
}

// Fase "usos": valores e chaves que o renomear não alcança (`tamanho="pequeno"`, `{ pequeno: … }`
// num Record, `Pick<X, 'nome'>`). Guia: o tipo esperado ali já tem o nome novo e não tem o antigo.
function faseUsos() {
  const ARQS_ALVO = (f) => !f.includes('/node_modules/') && (f.startsWith(SRC) || f.includes('/demo/') || f.includes('/tests/'));
  for (let volta = 1; volta <= 8; volta++) {
    const cfg = ts.getParsedCommandLineOfConfigFile(join(RAIZ, 'tsconfig.json'), {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} });
    const programa = ts.createProgram(cfg.fileNames, cfg.options);
    const tc = programa.getTypeChecker();
    const aceita = (tipo, v) => {
      if (!tipo) return false;
      const t = tc.getNonNullableType(tipo);
      const membros = t.isUnion() ? t.types : [t];
      return membros.some((m) => m.isStringLiteral() && m.value === v);
    };
    const temProp = (tipo, nome) => {
      if (!tipo) return false;
      if (tc.getPropertyOfType(tipo, nome)) return true;
      return tipo.isUnionOrIntersection() && tipo.types.some((t) => !!tc.getPropertyOfType(t, nome));
    };
    const elemento = (t) => (t ? tc.getIndexTypeOfType(tc.getNonNullableType(t), ts.IndexKind.Number) ?? undefined : undefined);
    const doSrc = (t) => {
      const s = t && (t.aliasSymbol ?? t.symbol);
      return !!s?.declarations?.some((d) => norm(d.getSourceFile().fileName).startsWith(SRC));
    };
    // o tipo do kole que espera este valor, seguindo array, `.map(...)`, parênteses e variável sem tipo
    function destino(no, visto = new Set()) {
      if (!no || visto.has(no)) return undefined;
      visto.add(no);
      const p = no.parent;
      if (!p) return undefined;
      if (ts.isParenthesizedExpression(p) || ts.isAsExpression(p) || ts.isSatisfiesExpression?.(p) || ts.isNonNullExpression(p)) return destino(p, visto);
      if (ts.isArrayLiteralExpression(p)) return elemento(destino(p, visto) ?? tc.getContextualType(p));
      if (ts.isSpreadElement(p)) return destino(p, visto);
      if ((ts.isArrowFunction(p) && p.body === no) || ts.isReturnStatement(p)) {
        const fn = ts.isArrowFunction(p) ? p : ts.findAncestor(p, ts.isFunctionLike);
        const chamada = fn?.parent;
        if (chamada && ts.isCallExpression(chamada) && ts.isPropertyAccessExpression(chamada.expression) && /^(map|flatMap)$/.test(chamada.expression.name.text))
          return elemento(destino(chamada, visto) ?? tc.getContextualType(chamada));
        return undefined;
      }
      if (ts.isConditionalExpression(p) && p.condition !== no) return destino(p, visto) ?? tc.getContextualType(p);
      if (ts.isVariableDeclaration(p) && p.initializer === no && !p.type && ts.isIdentifier(p.name)) {
        const sim = tc.getSymbolAtLocation(p.name);
        const sf = no.getSourceFile();
        let achado;
        (function procurar(n) {
          if (achado) return;
          if (ts.isIdentifier(n) && n !== p.name && n.text === p.name.text && tc.getSymbolAtLocation(n) === sim) {
            const t = destino(n, visto) ?? tc.getContextualType(n);
            if (t && doSrc(elemento(t) ?? t)) achado = t;
            else if (t && doSrc(t)) achado = t;
          }
          ts.forEachChild(n, procurar);
        })(sf);
        return achado;
      }
      const ctx = ts.isExpression(no) ? tc.getContextualType(no) : undefined;
      return ctx && doSrc(ctx) ? ctx : ctx;
    }
    let total = 0;
    for (const sf of programa.getSourceFiles()) {
      const arq = norm(sf.fileName);
      if (!ARQS_ALVO(arq)) continue;
      const ed = [];
      (function visitar(n) {
        // objeto literal cujo tipo só aparece adiante (variável, array, .map): chaves e valores
        if (ts.isObjectLiteralExpression(n)) {
          const ctx = tc.getContextualType(n);
          const dest = destino(n);
          const alvo = dest && doSrc(dest) ? dest : dest?.isUnion?.() && dest.types.some(doSrc) ? dest : undefined;
          if (alvo && !(ctx && doSrc(ctx))) {
            for (const pr of n.properties) {
              if (!(ts.isPropertyAssignment(pr) || ts.isShorthandPropertyAssignment(pr)) || !pr.name || !(ts.isIdentifier(pr.name) || ts.isStringLiteral(pr.name))) continue;
              const nome = pr.name.text;
              const novo = T.campos[nome] ?? T.literais[nome];
              let chave = nome;
              if (novo && novo !== nome && temProp(alvo, novo) && !temProp(alvo, nome)) {
                const ok = /^[A-Za-z_$][\w$]*$/.test(novo);
                ed.push({ ini: pr.name.getStart(sf), fim: pr.name.getEnd(), novo: ts.isShorthandPropertyAssignment(pr) ? `${ok ? novo : `'${novo}'`}: ${nome}` : ok ? novo : `'${novo}'` });
                chave = novo;
              }
              if (ts.isPropertyAssignment(pr) && (ts.isStringLiteral(pr.initializer) || ts.isNoSubstitutionTemplateLiteral(pr.initializer))) {
                const v = pr.initializer.text;
                const nv = T.literais[v];
                const prop = tc.getPropertyOfType(alvo, chave) ?? (alvo.isUnion() ? alvo.types.map((t) => tc.getPropertyOfType(t, chave)).find(Boolean) : undefined);
                if (nv && nv !== v && prop) {
                  const tp = tc.getTypeOfSymbol(prop);
                  if (aceita(tp, nv) && !aceita(tp, v)) {
                    const aspas = pr.initializer.getText(sf)[0];
                    ed.push({ ini: pr.initializer.getStart(sf), fim: pr.initializer.getEnd(), novo: aspas + nv + aspas });
                  }
                }
              }
            }
          }
        }
        // `'grupo' in entrada`: o objeto já tem a propriedade nova
        if ((ts.isStringLiteral(n)) && ts.isBinaryExpression(n.parent) && n.parent.left === n && n.parent.operatorToken.kind === ts.SyntaxKind.InKeyword) {
          const novo = T.campos[n.text] ?? T.literais[n.text];
          const t = tc.getTypeAtLocation(n.parent.right);
          if (novo && novo !== n.text && temProp(t, novo) && !temProp(t, n.text)) {
            const aspas = n.getText(sf)[0];
            ed.push({ ini: n.getStart(sf), fim: n.getEnd(), novo: aspas + novo + aspas });
          }
        }
        // comparação e case: o outro lado já é do tipo novo
        if ((ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) && T.literais[n.text] && T.literais[n.text] !== n.text) {
          const p = n.parent;
          let outro;
          if (ts.isBinaryExpression(p) && [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken, ts.SyntaxKind.EqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsToken].includes(p.operatorToken.kind))
            outro = p.left === n ? p.right : p.left;
          else if (ts.isCaseClause(p)) outro = p.parent.parent.expression;
          if (outro) {
            const t = tc.getTypeAtLocation(outro);
            const nv = T.literais[n.text];
            if (aceita(t, nv) && !aceita(t, n.text)) {
              const aspas = n.getText(sf)[0];
              ed.push({ ini: n.getStart(sf), fim: n.getEnd(), novo: aspas + nv + aspas });
            }
          }
        }
        // valor: o tipo esperado aceita o novo e não o antigo
        if ((ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) && !ts.isLiteralTypeNode(n.parent) && !ts.isImportDeclaration(n.parent) && !ts.isExportDeclaration(n.parent)
          && !(ts.isPropertyAssignment(n.parent) && n.parent.name === n)) {
          const novo = T.literais[n.text];
          if (novo && novo !== n.text) {
            const ctx = tc.getContextualType(n);
            if (ctx && aceita(ctx, novo) && !aceita(ctx, n.text)) {
              const aspas = n.getText(sf)[0];
              ed.push({ ini: n.getStart(sf), fim: n.getEnd(), novo: aspas + novo + aspas });
            }
          }
        }
        // chave de objeto: o tipo esperado tem a propriedade nova e não a antiga
        if ((ts.isPropertyAssignment(n) || ts.isShorthandPropertyAssignment(n) || ts.isMethodDeclaration(n)) && ts.isObjectLiteralExpression(n.parent)
          && n.name && (ts.isIdentifier(n.name) || ts.isStringLiteral(n.name))) {
          const nome = n.name.text;
          const novo = T.literais[nome] ?? T.campos[nome];
          if (novo && novo !== nome) {
            const ctx = tc.getContextualType(n.parent);
            if (ctx && temProp(ctx, novo) && !temProp(ctx, nome)) {
              const txt = ts.isShorthandPropertyAssignment(n) ? `${/^[A-Za-z_$][\w$]*$/.test(novo) ? novo : `'${novo}'`}: ${nome}` : /^[A-Za-z_$][\w$]*$/.test(novo) ? novo : `'${novo}'`;
              ed.push({ ini: n.name.getStart(sf), fim: n.name.getEnd(), novo: txt });
            }
          }
        }
        // chave em tipo: Pick<X, 'nome'>, X['nome'], Omit<…>
        if (ts.isLiteralTypeNode(n) && ts.isStringLiteral(n.literal)) {
          const v = n.literal.text;
          const novo = T.campos[v];
          let base = null;
          if (ts.isIndexedAccessTypeNode(n.parent)) base = n.parent.objectType;
          else {
            let q = n.parent;
            while (q && ts.isUnionTypeNode(q)) q = q.parent;
            if (q && ts.isTypeReferenceNode(q) && /^(Omit|Pick)$/.test(q.typeName.getText(sf))) base = q.typeArguments?.[0];
          }
          if (novo && base) {
            const t = tc.getTypeAtLocation(base);
            if (temProp(t, novo) && !temProp(t, v)) ed.push({ ini: n.literal.getStart(sf), fim: n.literal.getEnd(), novo: `'${novo}'` });
          }
        }
        ts.forEachChild(n, visitar);
      })(sf);
      if (!ed.length) continue;
      let s = sf.getFullText();
      ed.sort((a, b) => b.ini - a.ini);
      let limite = Infinity;
      for (const e of ed) { if (e.fim > limite) continue; s = s.slice(0, e.ini) + e.novo + s.slice(e.fim); limite = e.ini; total++; }
      if (APLICAR) writeFileSync(arq, s);
    }
    const erros = ts.getPreEmitDiagnostics(programa).filter((d) => d.category === ts.DiagnosticCategory.Error).length;
    console.log(`volta ${volta}: ${total} troca(s); erros de tipo antes desta volta: ${erros}`);
    if (!total || !APLICAR) break;
  }
}

// Fase "caminhos": renomeações pontuais por caminho, lidas de migracao/1.0/caminhos.tsv
// (`arquivo<TAB>Declaracao.campo.subcampo<TAB>novo`), pelo renomear do TypeScript.
function faseCaminhos() {
  const { ls } = servico();
  const programa = ls.getProgram();
  const linhas = readFileSync(join(RAIZ, 'migracao/1.0/caminhos.tsv'), 'utf8').split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#')).map((l) => l.split('\t'));
  const alvos = [];
  for (const [rel, caminho, novo] of linhas) {
    const sf = programa.getSourceFile(norm(join(RAIZ, rel)));
    if (!sf) { console.log('arquivo não achado:', rel); continue; }
    const [raiz, ...partes] = caminho.split('.');
    let no = null;
    for (const st of sf.statements) {
      if ((ts.isInterfaceDeclaration(st) || ts.isTypeAliasDeclaration(st)) && st.name.text === raiz) no = st;
      if (ts.isVariableStatement(st)) for (const d of st.declarationList.declarations) if (ts.isIdentifier(d.name) && d.name.text === raiz) no = d.initializer;
    }
    const membros = (n) => {
      while (n && (ts.isAsExpression(n) || ts.isSatisfiesExpression?.(n) || ts.isParenthesizedExpression(n))) n = n.expression;
      if (!n) return [];
      if (ts.isObjectLiteralExpression(n)) return n.properties;
      if (ts.isInterfaceDeclaration(n)) return n.members;
      if (ts.isTypeAliasDeclaration(n) && ts.isTypeLiteralNode(n.type)) return n.type.members;
      if (ts.isTypeLiteralNode(n)) return n.members;
      return [];
    };
    let alvo = null;
    for (const [i, parte] of partes.entries()) {
      const m = membros(no).find((x) => x.name && (x.name.text ?? x.name.getText(sf)) === parte);
      if (!m) { alvo = null; break; }
      if (i === partes.length - 1) alvo = m;
      else no = m.initializer ?? m.type;
    }
    if (!alvo) { console.log('caminho não achado:', rel, caminho); continue; }
    alvos.push({ arquivo: norm(sf.fileName), pos: alvo.name.getStart(sf) + (ts.isStringLiteral(alvo.name) ? 1 : 0), novo, de: caminho });
  }
  const edicoes = new Map();
  for (const a of alvos) {
    for (const l of ls.findRenameLocations(a.arquivo, a.pos, false, false, { providePrefixAndSuffixTextForRename: true }) ?? []) {
      const f = norm(l.fileName);
      if (f.includes('/node_modules/')) continue;
      const precisaAspas = !/^[A-Za-z_$][\w$]*$/.test(a.novo);
      const original = readFileSync(f, 'utf8').slice(l.textSpan.start - 1, l.textSpan.start);
      const dentroDeAspas = original === "'" || original === '"';
      const nome = precisaAspas && !dentroDeAspas ? `'${a.novo}'` : a.novo;
      if (!edicoes.has(f)) edicoes.set(f, new Map());
      edicoes.get(f).set(l.textSpan.start, { len: l.textSpan.length, texto: (l.prefixText ?? '') + nome + (l.suffixText ?? '') });
    }
  }
  let total = 0;
  for (const [f, m] of edicoes) {
    let s = readFileSync(f, 'utf8');
    for (const [ini, e] of [...m].sort((x, y) => y[0] - x[0])) { s = s.slice(0, ini) + e.texto + s.slice(ini + e.len); total++; }
    if (APLICAR) writeFileSync(f, s);
  }
  console.log(`caminhos: ${alvos.length} alvo(s), ${total} edição(ões)${APLICAR ? ' (gravadas)' : ''}`);
}

// Fase "apelidos": o renomear com prefixo/sufixo deixa `Novo as Antigo` em imports e exports
// (index.ts exportando `UiProvider as ProvedorUi`). Aqui o nome antigo some de vez: renomeia o
// apelido para o nome novo, com todos os usos, e limpa o `X as X`.
function faseApelidos() {
  const reverso = new Map(Object.entries(T.exports).map(([pt, en]) => [pt, en]));
  for (let volta = 1; volta <= 5; volta++) {
    const { ls } = servico();
    const programa = ls.getProgram();
    const alvos = [];
    for (const sf of programa.getSourceFiles()) {
      const arq = norm(sf.fileName);
      if (arq.includes('/node_modules/') || !(arq.startsWith(SRC) || arq.includes('/demo/') || arq.includes('/tests/'))) continue;
      (function visitar(n) {
        if ((ts.isImportSpecifier(n) || ts.isExportSpecifier(n)) && n.propertyName && reverso.get(n.name.text) === n.propertyName.text)
          alvos.push({ arquivo: arq, pos: n.name.getStart(sf), novo: n.propertyName.text });
        ts.forEachChild(n, visitar);
      })(sf);
    }
    if (!alvos.length) break;
    // um por arquivo de cada vez (as posições mudam depois de cada renomeação)
    const porArquivo = new Map();
    for (const a of alvos) if (!porArquivo.has(a.arquivo)) porArquivo.set(a.arquivo, a);
    const edicoes = new Map();
    for (const a of alvos) {
      for (const l of ls.findRenameLocations(a.arquivo, a.pos, false, false, { providePrefixAndSuffixTextForRename: false }) ?? []) {
        const f = norm(l.fileName);
        if (f.includes('/node_modules/')) continue;
        if (!edicoes.has(f)) edicoes.set(f, new Map());
        edicoes.get(f).set(l.textSpan.start, { len: l.textSpan.length, texto: a.novo });
      }
    }
    let total = 0;
    for (const [f, m] of edicoes) {
      let s = readFileSync(f, 'utf8');
      for (const [ini, e] of [...m].sort((x, y) => y[0] - x[0])) { s = s.slice(0, ini) + e.texto + s.slice(ini + e.len); total++; }
      // `UiProvider as UiProvider` → `UiProvider`
      s = s.replace(/\b(type\s+)?([A-Za-z_$][\w$]*) as \2\b/g, (_, tipo = '', n) => `${tipo}${n}`);
      if (APLICAR) writeFileSync(f, s);
    }
    console.log(`volta ${volta}: ${alvos.length} apelido(s), ${total} edição(ões)`);
    if (!APLICAR) break;
  }
}

// Fase "erros" (só demo e testes): os erros de tipo apontam o que falta. Valores antigos citados na
// mensagem (`'pri' | 'destaque'` não cabe em AlertColor) e chaves antigas (falta `value`/`label` num
// objeto com `valor`/`rotulo`) são trocados no arquivo do erro; as chaves pelo renomear (leva os acessos).
function faseErros() {
  const NOVO_DE_CHAVE = (k) => T.campos[k] ?? T.literais[k];
  for (let volta = 1; volta <= 6; volta++) {
    const { ls } = servico();
    const programa = ls.getProgram();
    const lits = new Map(); // arquivo -> Set(valor antigo)
    const chaves = new Map(); // arquivo -> Set(chave antiga)
    const add = (m, f, v) => { if (!m.has(f)) m.set(f, new Set()); m.get(f).add(v); };
    let erros = 0;
    for (const d of ts.getPreEmitDiagnostics(programa)) {
      if (!d.file || d.category !== ts.DiagnosticCategory.Error) continue;
      const arq = norm(d.file.fileName);
      if (!(arq.includes('/demo/') || arq.includes('/tests/')) || arq.includes('/node_modules/')) continue;
      erros++;
      const msg = ts.flattenDiagnosticMessageText(d.messageText, '\n');
      // valores: o lado esquerdo da mensagem (o tipo que não cabe)
      for (const m of msg.matchAll(/(?:Type|types) '([^']*(?:'[^']*)*?)' (?:is not assignable|and)/g))
        for (const v of m[1].matchAll(/"([^"]+)"/g)) if (T.literais[v[1]] && T.literais[v[1]] !== v[1]) add(lits, arq, v[1]);
      // chaves: as que faltam (novas) × as do objeto (antigas)
      const faltam = new Set();
      for (const m of msg.matchAll(/missing the following properties from type '[^']*': ([^\n]+)/g)) m[1].split(/,\s*|\s+and\s+/).forEach((x) => faltam.add(x.replace(/\.$/, '').trim()));
      for (const m of msg.matchAll(/Property '([^']+)' is missing in type/g)) faltam.add(m[1]);
      for (const m of msg.matchAll(/'\(?\{([^']*)\}\)?(?:\[\])*'/g))
        for (const k of m[1].matchAll(/(?:^\s*|;\s*|\{\s*)([A-Za-z_$][\w$]*)\??:/g)) {
          const novo = NOVO_DE_CHAVE(k[1]);
          if (novo && faltam.has(novo)) add(chaves, arq, k[1]);
        }
      for (const m of msg.matchAll(/and '([A-Za-z_$][\w$]*)' does not exist in type/g)) if (NOVO_DE_CHAVE(m[1])) add(chaves, arq, m[1]);
      for (const m of msg.matchAll(/Property '([A-Za-z_$][\w$]*)' does not exist on type/g)) if (NOVO_DE_CHAVE(m[1])) add(chaves, arq, m[1]);
    }
    const alvosRenomear = [];
    const edLits = new Map();
    for (const sf of programa.getSourceFiles()) {
      const arq = norm(sf.fileName);
      const L = lits.get(arq);
      const K = chaves.get(arq);
      if (!L && !K) continue;
      (function visitar(n) {
        if (L && (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) && L.has(n.text) && !ts.isImportDeclaration(n.parent) && !ts.isLiteralTypeNode(n.parent)
          && !(ts.isPropertyAssignment(n.parent) && n.parent.name === n)
          && !(ts.isCallExpression(n.parent) && /^(t|tx|tc|tp|traduzir)$/.test(n.parent.expression.getText(sf)))) {
          if (!edLits.has(arq)) edLits.set(arq, []);
          const aspas = n.getText(sf)[0];
          edLits.get(arq).push({ ini: n.getStart(sf), fim: n.getEnd(), novo: aspas + T.literais[n.text] + aspas });
        }
        if (K && (ts.isPropertyAssignment(n) || ts.isShorthandPropertyAssignment(n)) && n.name && ts.isIdentifier(n.name) && K.has(n.name.text) && ts.isObjectLiteralExpression(n.parent))
          alvosRenomear.push({ arquivo: arq, pos: n.name.getStart(sf), novo: NOVO_DE_CHAVE(n.name.text) });
        ts.forEachChild(n, visitar);
      })(sf);
    }
    const edicoes = new Map();
    for (const a of alvosRenomear)
      for (const l of ls.findRenameLocations(a.arquivo, a.pos, false, false, { providePrefixAndSuffixTextForRename: true }) ?? []) {
        const f = norm(l.fileName);
        if (f.includes('/node_modules/') || f.startsWith(SRC)) continue; // o src já está certo
        if (!edicoes.has(f)) edicoes.set(f, new Map());
        edicoes.get(f).set(l.textSpan.start, { len: l.textSpan.length, texto: (l.prefixText ?? '') + a.novo + (l.suffixText ?? '') });
      }
    for (const [f, lista] of edLits) {
      if (!edicoes.has(f)) edicoes.set(f, new Map());
      for (const e of lista) if (!edicoes.get(f).has(e.ini)) edicoes.get(f).set(e.ini, { len: e.fim - e.ini, texto: e.novo });
    }
    let total = 0;
    for (const [f, m] of edicoes) {
      let s = readFileSync(f, 'utf8');
      let limite = Infinity;
      for (const [ini, e] of [...m].sort((x, y) => y[0] - x[0])) {
        if (ini + e.len > limite) continue;
        s = s.slice(0, ini) + e.texto + s.slice(ini + e.len);
        limite = ini;
        total++;
      }
      if (APLICAR) writeFileSync(f, s);
    }
    console.log(`volta ${volta}: ${erros} erro(s) na demo; ${total} troca(s)`);
    if (!total || !APLICAR) break;
  }
}

// Fase "arquivos": renomeia pastas e arquivos do src pela tabela (git mv) e corrige os imports
// relativos de todo o projeto (src, demo, tests, scripts e configs).
function faseArquivos() {
  const { execFileSync } = createRequire(import.meta.url)('node:child_process');
  const { existsSync, readdirSync, statSync, mkdirSync, rmdirSync } = createRequire(import.meta.url)('node:fs');
  const { dirname, relative, extname } = createRequire(import.meta.url)('node:path');
  // arquivo antigo (absoluto) → novo (absoluto); só arquivos (as pastas vêm junto)
  const mapa = new Map();
  for (const [de, para] of Object.entries(T.arquivos)) {
    if (de.endsWith('/')) continue;
    mapa.set(norm(join(RAIZ, de)), norm(join(RAIZ, para)));
  }
  const novo = (abs) => mapa.get(abs) ?? abs;
  // arquivos que importam algo (relativo)
  const fontes = [];
  (function ler(d) {
    for (const f of readdirSync(d)) {
      const p = join(d, f);
      if (['node_modules', 'dist', 'dist-demo', '.git', 'test-results', 'playwright-report'].includes(f)) continue;
      if (statSync(p).isDirectory()) ler(p);
      else if (/\.(tsx?|mjs|css)$/.test(f)) fontes.push(norm(p));
    }
  })(RAIZ);
  const EXTS = ['', '.ts', '.tsx', '.mjs', '.js', '.css', '/index.ts', '/index.tsx'];
  const resolver = (base, spec) => {
    for (const e of EXTS) { const c = norm(join(dirname(base), spec + e)); if (existsSync(c) && statSync(c).isFile()) return { abs: c, ext: e }; }
    return null;
  };
  const reescritas = new Map();
  let total = 0;
  for (const f of fontes) {
    const s = readFileSync(f, 'utf8');
    const destinoDoArquivo = novo(f);
    const s2 = s.replace(/(from\s+|import\s+|import\(\s*|@import\s+(?:url\()?)(['"])(\.{1,2}\/[^'"?]+)(\?[^'"]*)?\2/g, (inteiro, pre, aspas, spec, query = '') => {
      const r = resolver(f, spec);
      if (!r) return inteiro;
      const alvoNovo = novo(r.abs);
      if (alvoNovo === r.abs && destinoDoArquivo === f) return inteiro;
      // tira a extensão/index que o import original não escrevia
      let caminho = relative(dirname(destinoDoArquivo), alvoNovo).replace(/\\/g, '/');
      if (r.ext) caminho = caminho.slice(0, caminho.length - r.ext.length);
      if (!caminho.startsWith('.')) caminho = './' + caminho;
      if (caminho === spec) return inteiro;
      total++;
      return `${pre}${aspas}${caminho}${query}${aspas}`;
    });
    if (s2 !== s) reescritas.set(f, s2);
  }
  console.log(`imports corrigidos: ${total} em ${reescritas.size} arquivo(s); arquivos a mover: ${mapa.size}`);
  if (!APLICAR) return;
  for (const [f, s] of reescritas) writeFileSync(f, s);
  // move (git mv) e apaga as pastas antigas vazias
  for (const [de, para] of mapa) {
    if (!existsSync(de) || de === para) continue;
    mkdirSync(dirname(para), { recursive: true });
    // no Windows, troca só de maiúsculas precisa de um nome intermediário
    if (de.toLowerCase() === para.toLowerCase()) {
      execFileSync('git', ['mv', de, de + '.tmp'], { cwd: RAIZ });
      execFileSync('git', ['mv', de + '.tmp', para], { cwd: RAIZ });
    } else execFileSync('git', ['mv', de, para], { cwd: RAIZ });
  }
  (function limpar(d) {
    for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) limpar(p); }
    if (!readdirSync(d).length) rmdirSync(d);
  })(join(RAIZ, 'src'));
  console.log('arquivos movidos');
}

// Fase "docs": nomes antigos citados em documentação. Só dentro de crases e de blocos de código
// (README, JSDoc e comentários do src, textos da demo, traduções das props).
export function trocarEmCodigo(trecho) {
  let s = trecho;
  // valores entre aspas que são valores de prop conhecidos: severity="secundario" → "secondary"
  s = s.replace(/(['"])([a-zA-Z][\w-]*)\1/g, (inteiro, q, v) => (T.literais[v] && T.literais[v] !== v ? `${q}${T.literais[v]}${q}` : inteiro));
  // identificadores: exports, campos; arquivos de estilo
  s = s.replace(/(?<![\w$.'"-])([A-Za-z_$][\w$]*)(?![\w$])/g, (nome) => T.exports[nome] ?? (T.campos[nome] && T.campos[nome] !== nome ? T.campos[nome] : nome));
  s = s.replace(/\.([A-Za-z_$][\w$]*)(?![\w$])/g, (inteiro, nome) => (T.campos[nome] && T.campos[nome] !== nome ? `.${T.campos[nome]}` : T.exports[nome] ? `.${T.exports[nome]}` : inteiro));
  s = s.replace(/estilos\.css/g, 'styles.css').replace(/(?<![\w-])lp-/g, 'kl-');
  return s;
}
// só o que está entre crases (`…`) e nos blocos ```…```
export const trocarDocs = (texto) =>
  texto.replace(/```[\s\S]*?```|`[^`\n]+`/g, (bloco) => (bloco.startsWith('```') ? bloco.replace(/^(```\w*\n)([\s\S]*)(```)$/, (_, a, b, c) => a + trocarEmCodigo(b) + c) : '`' + trocarEmCodigo(bloco.slice(1, -1)) + '`'));

function faseDocs() {
  const { readdirSync, statSync } = createRequire(import.meta.url)('node:fs');
  const alvos = [join(RAIZ, 'README.md')];
  (function ler(d) {
    for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) ler(p); else if (/\.(tsx?)$/.test(f)) alvos.push(p); }
  })(join(RAIZ, 'src'));
  (function ler(d) {
    for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) ler(p); else if (/\.(ts)$/.test(f)) alvos.push(p); }
  })(join(RAIZ, 'demo/i18n'));
  let total = 0;
  for (const f of alvos) {
    const s = readFileSync(f, 'utf8');
    let s2;
    if (f.endsWith('.md')) s2 = trocarDocs(s);
    else if (f.includes('/demo/i18n/') || f.includes('\\demo\\i18n\\')) {
      // textos da demo: dentro das strings, só o que está entre crases
      s2 = s.replace(/'((?:[^'\\\n]|\\.)*)'/g, (inteiro, conteudo) => (conteudo.includes('`') ? `'${trocarDocs(conteudo)}'` : inteiro));
    } else {
      // src: só comentários
      s2 = s.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (c) => trocarDocs(c));
    }
    if (s2 !== s) { total++; if (APLICAR) writeFileSync(f, s2); }
  }
  // traduções das props: chave (texto pt do JSDoc) e valor passam pela mesma troca
  for (const arq of ['demo/docs/props.en.json', 'demo/docs/props.es.json']) {
    const p = join(RAIZ, arq);
    const bruto = readFileSync(p, 'utf8');
    const nl = bruto.includes('\r\n') ? '\r\n' : '\n';
    const obj = JSON.parse(bruto);
    const novo = Object.fromEntries(Object.entries(obj).map(([k, v]) => [trocarDocs(k), trocarDocs(v)]));
    if (APLICAR) writeFileSync(p, JSON.stringify(novo, null, 2).replace(/\n/g, nl) + nl);
  }
  console.log(`docs: ${total} arquivo(s) com nomes antigos citados${APLICAR ? ' (gravados)' : ''}`);
}

// Fase "codigo-docs": trechos de código guardados como texto nas páginas da documentação
// (`codigo={`<Estrutura …>`}`): o que o usuário lê e copia tem que estar com os nomes novos.
function faseCodigoDocs() {
  const { readdirSync, statSync } = createRequire(import.meta.url)('node:fs');
  const arquivos = [];
  (function ler(d) {
    for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) { if (f !== 'exemplos') ler(p); } else if (/\.tsx?$/.test(f)) arquivos.push(p); }
  })(join(RAIZ, 'demo/docs'));
  const pareceCodigo = (t) => /<[A-Z][A-Za-z]+[\s/>]|@celke\/kole-react|\b(aoMudar|rotulo|severidade|idiomaInicial|ProvedorUi)\b/.test(t);
  let total = 0;
  for (const f of arquivos) {
    const fonte = readFileSync(f, 'utf8');
    const sf = ts.createSourceFile(f, fonte, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const ed = [];
    (function visitar(n) {
      if (ts.isNoSubstitutionTemplateLiteral(n) || (ts.isStringLiteral(n) && !ts.isImportDeclaration(n.parent))) {
        const bruto = n.getText(sf).slice(1, -1);
        if (pareceCodigo(bruto)) { const novo = trocarEmCodigo(bruto); if (novo !== bruto) ed.push({ ini: n.getStart(sf) + 1, fim: n.getEnd() - 1, novo }); }
      } else if (ts.isTemplateExpression(n)) {
        const todo = n.getText(sf);
        if (pareceCodigo(todo)) {
          const partes = [n.head, ...n.templateSpans.map((s) => s.literal)];
          partes.forEach((parte, i) => {
            const ini = parte.getStart(sf) + 1;
            const fim = parte.getEnd() - (i === partes.length - 1 ? 1 : 2);
            const bruto = fonte.slice(ini, fim);
            const novo = trocarEmCodigo(bruto);
            if (novo !== bruto) ed.push({ ini, fim, novo });
          });
        }
      }
      ts.forEachChild(n, visitar);
    })(sf);
    if (!ed.length) continue;
    let s = fonte;
    for (const e of ed.sort((a, b) => b.ini - a.ini)) s = s.slice(0, e.ini) + e.novo + s.slice(e.fim);
    total += ed.length;
    if (APLICAR) writeFileSync(f, s);
  }
  console.log(`código nas docs: ${total} trecho(s)${APLICAR ? ' (gravados)' : ''}`);
}

if (fase === 'codigo-docs') faseCodigoDocs();
if (fase === 'docs') faseDocs();
if (fase === 'arquivos') faseArquivos();
if (fase === 'erros') faseErros();
if (fase === 'apelidos') faseApelidos();
if (fase === 'ts') faseTs();
if (fase === 'caminhos') faseCaminhos();
if (fase === 'usos') faseUsos();
