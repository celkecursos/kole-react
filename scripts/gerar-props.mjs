// Generates demo/docs/props.gerado.json: each component's props, read from the TypeScript types.
//
// For each interface exported by src/index.ts (`XxxProps` becomes the key `Xxx`), records name, type,
// whether it's required, default value (read from the destructuring in the `Xxx` component),
// description (JSDoc) and which interface it came from. Props inherited from React types
// (native HTML attributes) don't go in: they only become a note in `externos`.
//
// Usage: node scripts/gerar-props.mjs          → rewrites the JSON
//      node scripts/gerar-props.mjs --conferir → fails if the JSON is outdated
import { readFileSync, writeFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import ts from 'typescript';

const RAIZ = resolve(import.meta.dirname, '..');
const SRC = resolve(RAIZ, 'src');
const SAIDA = resolve(RAIZ, 'demo/docs/props.gerado.json');

const dentroDoSrc = (arquivo) => resolve(arquivo).startsWith(SRC);
const caminho = (arquivo) => relative(RAIZ, arquivo).replace(/\\/g, '/');

const config = ts.getParsedCommandLineOfConfigFile(resolve(RAIZ, 'tsconfig.json'), {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} });
const programa = ts.createProgram([resolve(SRC, 'index.ts')], config.options);
const checker = programa.getTypeChecker();
const indice = programa.getSourceFile(resolve(SRC, 'index.ts'));

/**
 * Options of a union of literals, in the order they're written, opening
 * src aliases (`ButtonSeverity`, `Severity | 'primary'`). `null` if it isn't one.
 */
function opcoesLiterais(no) {
  if (ts.isParenthesizedTypeNode(no)) return opcoesLiterais(no.type);
  if (ts.isLiteralTypeNode(no)) return [no.getText()];
  if (ts.isUnionTypeNode(no)) {
    const partes = no.types.map(opcoesLiterais);
    return partes.every(Boolean) ? partes.flat() : null;
  }
  if (ts.isTypeReferenceNode(no) && !no.typeArguments) {
    let s = checker.getSymbolAtLocation(no.typeName);
    if (s && s.flags & ts.SymbolFlags.Alias) s = checker.getAliasedSymbol(s);
    const d = s?.declarations?.[0];
    if (d && ts.isTypeAliasDeclaration(d) && dentroDoSrc(d.getSourceFile().fileName)) return opcoesLiterais(d.type);
  }
  return null;
}

/** Type text: a union of literals becomes `'a' | 'b'`; the rest, as written in the code. */
function textoDoTipo(prop, decl) {
  if (decl.type) {
    const opcoes = opcoesLiterais(decl.type);
    if (opcoes) return opcoes.join(' | ');
    return decl.type.getText().replace(/\s+/g, ' ').replace(/\s*\|\s*undefined$/, '');
  }
  return checker.typeToString(checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(prop, decl)));
}

/** Text of an `extends` base, opening a local alias (`InputNativo` → `Omit<InputHTMLAttributes…>`). */
function textoDaBase(t) {
  let s = checker.getSymbolAtLocation(t.expression);
  if (s && s.flags & ts.SymbolFlags.Alias) s = checker.getAliasedSymbol(s);
  const d = s?.declarations?.[0];
  const local = d && ts.isTypeAliasDeclaration(d) && dentroDoSrc(d.getSourceFile().fileName);
  const texto = local ? d.type.getText() : t.getText();
  return texto.replace(/\s+/g, ' ');
}

// Default texts that come from the dictionary: the pt-BR one, read from the source itself.
const PT_BR = (() => {
  const fonte = readFileSync(resolve(SRC, 'i18n/pt-BR.ts'), 'utf8');
  const js = ts.transpileModule(fonte, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const modulo = { exports: {} };
  new Function('module', 'exports', 'require', js)(modulo, modulo.exports, () => ({}));
  return modulo.exports.textosPtBR;
})();
// aliases used in the components for a whole dictionary section
const SECAO_DO_APELIDO = { TXT: 'calendario', tg: 'grafico', tq: 'quadro', tp: 'periodo' };

/**
 * `t.tabela.rotulo`, `tx.kanban.quadro`, `TXT.vazioMes`… → `'Tabela de dados'`
 * (the pt-BR text, quoted, like a default written in the code); `null` if it's not from the dictionary.
 */
function textoDoDicionario(expr) {
  const m = /^(\w+)((?:\.\w+)+)$/.exec(expr.trim());
  if (!m) return null;
  const partes = m[2].slice(1).split('.');
  if (SECAO_DO_APELIDO[m[1]]) partes.unshift(SECAO_DO_APELIDO[m[1]]);
  const v = partes.reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), PT_BR);
  return typeof v === 'string' ? `'${v}'` : null;
}

/** `{ nome: 'padrão' }` read from `function Xxx({ nome = 'padrão' })` or `forwardRef(function Xxx({ … }))`. */
function padroesDoComponente(arquivo, nome) {
  const padroes = {};
  let achou = false;
  const lerParametro = (fn) => {
    const p = fn.parameters[0]?.name;
    if (!p || !ts.isObjectBindingPattern(p)) return;
    achou = true;
    const corpo = fn.body?.getText() ?? '';
    for (const el of p.elements) {
      const chave = (el.propertyName ?? el.name).getText();
      if (!el.initializer) {
        // language text: `label: rotuloProp` + `const rotulo = rotuloProp ?? t.tabela.rotulo`
        if (!el.propertyName) continue;
        const local = el.name.getText();
        const m = new RegExp(`const \\w+ = ${local} \\?\\? ([\\w.]+);`).exec(corpo);
        const texto = m && textoDoDicionario(m[1]);
        if (texto) padroes[chave] = texto;
        continue;
      }
      const inicial = el.initializer.getText().replace(/\s+/g, ' ');
      padroes[chave] = textoDoDicionario(inicial) ?? inicial;
    }
  };
  const visitar = (no) => {
    if (achou) return;
    if ((ts.isFunctionDeclaration(no) || ts.isFunctionExpression(no)) && no.name?.text === nome) return lerParametro(no);
    if (ts.isVariableDeclaration(no) && no.name.getText() === nome && no.initializer) {
      const fn = no.initializer;
      if (ts.isArrowFunction(fn)) return lerParametro(fn);
    }
    ts.forEachChild(no, visitar);
  };
  visitar(arquivo);
  return padroes;
}

const resultado = {};
const modulo = checker.getSymbolAtLocation(indice);
for (let simbolo of checker.getExportsOfModule(modulo)) {
  if (simbolo.flags & ts.SymbolFlags.Alias) simbolo = checker.getAliasedSymbol(simbolo);
  const decl = simbolo.declarations?.find(ts.isInterfaceDeclaration);
  if (!decl) continue;

  // XxxProps → key "Xxx" (the component); other interfaces (ToastOptions, Column…) → their own name
  const interfaceNome = decl.name.text;
  const ehProps = interfaceNome.endsWith('Props');
  const componente = ehProps ? interfaceNome.slice(0, -'Props'.length) : interfaceNome;
  if (resultado[componente]) continue;
  const arquivo = decl.getSourceFile();
  const padroes = padroesDoComponente(arquivo, componente);

  // bases from outside src (React/HTML attributes): just the note
  const externos = (decl.heritageClauses ?? [])
    .flatMap((h) => h.types)
    .filter((t) => {
      const s = checker.getTypeAtLocation(t.expression).getSymbol() ?? checker.getSymbolAtLocation(t.expression);
      const arq = s?.declarations?.[0]?.getSourceFile().fileName;
      return !arq || !dentroDoSrc(arq);
    })
    .map(textoDaBase);

  const props = [];
  for (const prop of checker.getPropertiesOfType(checker.getDeclaredTypeOfSymbol(simbolo))) {
    const d = prop.valueDeclaration ?? prop.declarations?.[0];
    if (!d || !dentroDoSrc(d.getSourceFile().fileName)) continue;
    const dono = ts.isInterfaceDeclaration(d.parent) ? d.parent.name.text : interfaceNome;
    props.push({
      nome: prop.name,
      tipo: textoDoTipo(prop, d),
      obrigatorio: !(prop.flags & ts.SymbolFlags.Optional),
      ...(padroes[prop.name] !== undefined && { padrao: padroes[prop.name] }),
      descricao: ts.displayPartsToString(prop.getDocumentationComment(checker)).replace(/\s*\n\s*/g, ' ').trim(),
      ...(dono !== interfaceNome && { de: dono }),
    });
  }

  resultado[componente] = { interface: interfaceNome, arquivo: caminho(arquivo.fileName), externos, props };
}

const ordenado = Object.fromEntries(Object.entries(resultado).sort(([a], [b]) => a.localeCompare(b)));
const json = JSON.stringify(ordenado, null, 2) + '\n';

// Description translations (demo/docs/props.<language>.json): the key is the English JSDoc text.
// A new or changed JSDoc has no translation (shows in English in the docs) until someone translates it.
const IDIOMAS_TRADUCAO = ['pt-BR', 'es'];
const arquivoTraducao = (idioma) => resolve(RAIZ, `demo/docs/props.${idioma}.json`);
const descricoes = [...new Set(Object.values(ordenado).flatMap((e) => e.props.map((p) => p.descricao).filter(Boolean)))];
function situacaoTraducoes() {
  return IDIOMAS_TRADUCAO.map((idioma) => {
    let dic = {};
    try {
      dic = JSON.parse(readFileSync(arquivoTraducao(idioma), 'utf8'));
    } catch {
      /* ainda não existe */
    }
    const vigentes = new Set(descricoes);
    return {
      idioma,
      dic,
      faltando: descricoes.filter((pt) => !dic[pt]),
      sobrando: Object.keys(dic).filter((pt) => !vigentes.has(pt)),
    };
  });
}
const amostra = (lista) => lista.slice(0, 5).map((s) => `    · ${s.slice(0, 90)}`).join('\n') + (lista.length > 5 ? `\n    … e mais ${lista.length - 5}` : '');

if (process.argv.includes('--conferir')) {
  let atual = '';
  try {
    // CRLF from the Windows checkout doesn't count as a difference
    atual = readFileSync(SAIDA, 'utf8').replace(/\r\n/g, '\n');
  } catch {
    /* ainda não existe */
  }
  let falhou = false;
  if (atual !== json) {
    console.error('demo/docs/props.gerado.json está desatualizado: rode `npm run docs:props`.');
    falhou = true;
  }
  for (const { idioma, faltando, sobrando } of situacaoTraducoes()) {
    if (faltando.length) {
      console.error(`props.${idioma}.json: ${faltando.length} descrição(ões) sem tradução:\n${amostra(faltando)}`);
      falhou = true;
    }
    if (sobrando.length) {
      console.error(`props.${idioma}.json: ${sobrando.length} tradução(ões) de texto que não existe mais (rode \`npm run docs:props\` para limpar):\n${amostra(sobrando)}`);
      falhou = true;
    }
  }
  if (falhou) process.exit(1);
  console.log(`props.gerado.json em dia (${Object.keys(ordenado).length} componentes); traduções pt-BR e es completas (${descricoes.length} descrições).`);
} else {
  writeFileSync(SAIDA, json);
  console.log(`props.gerado.json: ${Object.keys(ordenado).length} componentes.`);
  // cleans up translations of texts that left the JSDoc and reports what's left to translate
  for (const { idioma, dic, faltando, sobrando } of situacaoTraducoes()) {
    if (sobrando.length) {
      const limpo = Object.fromEntries(descricoes.filter((pt) => dic[pt]).map((pt) => [pt, dic[pt]]));
      writeFileSync(arquivoTraducao(idioma), JSON.stringify(limpo, null, 2) + '\n');
      console.log(`props.${idioma}.json: ${sobrando.length} tradução(ões) antiga(s) removida(s).`);
    }
    if (faltando.length) console.log(`props.${idioma}.json: ${faltando.length} descrição(ões) sem tradução (saem em inglês):\n${amostra(faltando)}`);
  }
}
