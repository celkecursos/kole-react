// Builds the 1.0 name table from the inventory and the word dictionary
// (migracao/1.0/palavras-*.tsv), the hand-named exports
// (exports.tsv) and the hand corrections of fields and values (campos.tsv,
// literais.tsv). Generates migracao/1.0/migracao-1.0.json and the review report.
//   node scripts/inventario-nomes.mjs && node scripts/compor-nomes.mjs
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const RAIZ = new URL('..', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const PASTA = join(RAIZ, 'migracao/1.0');
const inv = JSON.parse(readFileSync(process.argv[2] ?? join(RAIZ, 'migracao/1.0/inventario.json'), 'utf8'));

const lerTsv = (arq) =>
  existsSync(arq)
    ? readFileSync(arq, 'utf8').split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#')).map((l) => l.split('\t'))
    : [];

// ---------------------------------------------------------------- dictionary
const PALAVRA = new Map();
const DUVIDA_PALAVRA = new Set();
for (const f of readdirSync(PASTA).filter((f) => /^palavras-.*\.tsv$/.test(f)).sort())
  for (const [pt, en, nota = ''] of lerTsv(join(PASTA, f))) {
    PALAVRA.set(pt, en === '=' ? pt : en);
    if (nota.startsWith('?')) DUVIDA_PALAVRA.add(pt);
  }
const tr = (p) => PALAVRA.get(p) ?? p;

const quebrar = (n) => n.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2').split(/[\s_-]+/).filter(Boolean).map((p) => p.toLowerCase());
const camel = (ps) => ps.map((p, i) => (i ? p[0].toUpperCase() + p.slice(1) : p)).join('');
const pascal = (ps) => ps.map((p) => p[0].toUpperCase() + p.slice(1)).join('');
// multi-part English words in the dictionary (`inProgress`, `content-card`)
const partes = (en) => quebrar(en);

// ---------------------------------------------------------------- exports
const EXPORT = new Map();
const DUVIDA_EXPORT = new Set();
for (const [pt, en, nota = ''] of lerTsv(join(PASTA, 'exports.tsv'))) {
  EXPORT.set(pt, en);
  if (nota.startsWith('?')) DUVIDA_EXPORT.add(pt);
}
const nomesPt = new Set(inv.exports.map((e) => e.nome));
for (const e of inv.exports)
  if (e.nome.endsWith('Props') && !EXPORT.has(e.nome) && nomesPt.has(e.nome.slice(0, -5))) EXPORT.set(e.nome, EXPORT.get(e.nome.slice(0, -5)) + 'Props');

// ---------------------------------------------------------------- campos (camelCase)
const VERBOS = new Set(['abrir', 'adicionar', 'alterar', 'alternar', 'ampliar', 'aplicar', 'arrastar', 'avisar', 'baixar', 'buscar', 'cancelar',
  'clicar', 'colorir', 'concluir', 'confiar', 'confirmar', 'consultar', 'copiar', 'decodificar', 'definir', 'dividir', 'editar', 'entrar',
  'enviar', 'escolher', 'esticar', 'excluir', 'exigir', 'expandir', 'falhar', 'fechar', 'filtrar', 'fixar', 'formatar', 'girar', 'herdar',
  'inscrever', 'interpolar', 'ir', 'ler', 'limpar', 'marcar', 'mostrar', 'mover', 'mudar', 'navegar', 'normalizar', 'ocultar', 'ordenar',
  'parar', 'passar', 'pesquisar', 'pular', 'quebrar', 'recarregar', 'recolher', 'recusar', 'registrar', 'remover', 'renomear', 'reordenar',
  'repetir', 'revelar', 'rolar', 'salvar', 'selecionar', 'soltar', 'somar', 'tentar', 'validar', 'voltar', 'ver', 'pode', 'aceitar']);
const PREFIXOS_MANTEM = new Set(['max', 'min', 'sem', 'com', 'eh', 'is', 'somente', 'tela', 'nao', 'mais', 'ultimo', 'meio', 'super']);

function comporCampo(nome) {
  if (/^(aria|data)-|^on[A-Z]|^(children|className|style|id|key|ref|href|src|alt|type|name|title|placeholder|disabled|role|tabIndex)$/.test(nome))
    return { en: nome, regra: 'já em inglês' };
  let ws = quebrar(nome);
  let duvida = ws.some((w) => DUVIDA_PALAVRA.has(w));
  const nota = duvida ? 'palavra em decisão: ' + ws.filter((w) => DUVIDA_PALAVRA.has(w)).join(', ') : '';
  // aoMudarAberto → onOpenChange ; aoClicarDia → onDayClick
  if (ws[0] === 'ao' && ws.length >= 2) {
    const verbo = partes(tr(ws[1]));
    const resto = ws.slice(2).reverse().flatMap((w) => partes(tr(w)));
    return { en: 'on' + pascal([...resto, ...verbo]), regra: 'evento ao… → on…', duvida, nota };
  }
  // abertoInicial → defaultOpen
  if (ws.at(-1) === 'inicial' && ws.length >= 2)
    return { en: camel(['default', ...ws.slice(0, -1).reverse().flatMap((w) => partes(tr(w)))]), regra: '…Inicial → default…', duvida, nota };
  // verb or modifier in front: keeps the order (mostrarRotulo → showLabel, maxCaracteres → maxChars)
  if (VERBOS.has(ws[0]) || PREFIXOS_MANTEM.has(ws[0]) || ws.length === 1)
    return { en: camel(ws.flatMap((w) => partes(tr(w)))), regra: ws.length === 1 ? 'palavra' : 'ordem mantida', duvida, nota };
  // substantivos compostos: inverte (rotuloBotao → buttonLabel, larguraColuna → columnWidth)
  return { en: camel(ws.reverse().flatMap((w) => partes(tr(w)))), regra: 'composto invertido', duvida, nota };
}

const CAMPO_MAO = new Map(lerTsv(join(PASTA, 'campos.tsv')).map(([pt, en, nota = '']) => [pt, { en, nota }]));
// Fields the inventory misses (keys of exported `as const` objects, e.g. MASKS) come only from campos.tsv.
const campos = [...new Set([...Object.keys(inv.campos), ...CAMPO_MAO.keys()])].map((pt) => {
  const m = CAMPO_MAO.get(pt);
  const c = m ? { en: m.en, regra: 'à mão', duvida: m.nota.startsWith('?'), nota: m.nota } : comporCampo(pt);
  return { pt, ...c, onde: (inv.campos[pt] ?? []).slice(0, 4) };
});

// ---------------------------------------------------------------- literals (prop values)
const LIT_MAO = new Map(lerTsv(join(PASTA, 'literais.tsv')).map(([pt, en, nota = '']) => [pt, { en, nota }]));
// Values the inventory misses (unions mixed with ReactNode, e.g. BreadcrumbSeparator) come only from literais.tsv.
const chavesLiterais = [...new Set([...Object.keys(inv.literais), ...LIT_MAO.keys()])];
const literais = chavesLiterais.map((pt) => {
  const m = LIT_MAO.get(pt);
  if (m) return { pt, en: m.en, regra: 'à mão', duvida: m.nota.startsWith('?'), nota: m.nota, onde: (inv.literais[pt] ?? []).slice(0, 4) };
  // camelCase (option key, field type): same rules as the fields
  if (/[a-z][A-Z]/.test(pt) && !pt.includes('-')) {
    const c = comporCampo(pt);
    return { pt, en: c.en, regra: 'camelCase: ' + c.regra, duvida: c.duvida, onde: inv.literais[pt].slice(0, 4) };
  }
  const ws = pt.split('-');
  const en = ws.flatMap((w) => quebrar(w).flatMap((x) => partes(tr(x)))).join('-');
  return { pt, en, regra: 'palavra a palavra', duvida: ws.some((w) => DUVIDA_PALAVRA.has(w)), onde: inv.literais[pt].slice(0, 4) };
});

// ---------------------------------------------------------------- CSS
const LITERAL_NOVO = new Map(literais.map((l) => [l.pt, l.en]));
// a class block that is a component name comes from its new name (lp-campo-mensagem → kl-message-input)
const BLOCOS = new Map(lerTsv(join(PASTA, 'blocos-css.tsv')).map(([pt, en]) => [pt, en]));
const TOKEN_MAO = new Map(lerTsv(join(PASTA, 'tokens.tsv')).map(([pt, en]) => [pt, en]));
function comporClasse(cls, prefixoNovo) {
  // lp-bloco[-elemento][--modificador]
  const sem = cls.replace(/^lp-/, '');
  const [base, ...mods] = sem.split('--');
  let palavras = base.split('-');
  let saida = [];
  // longest prefix of the base that is a component block
  for (let n = palavras.length; n >= 1; n--) {
    const cand = palavras.slice(0, n).join('-');
    if (BLOCOS.has(cand)) { saida = [BLOCOS.get(cand)]; palavras = palavras.slice(n); break; }
  }
  saida.push(...palavras.map((w) => (/^\d+$/.test(w) ? w : partes(tr(w)).join('-'))));
  // modifier built from the prop value (`lp-btn--${severidade}`): uses the value map
  const modsEn = mods.map((m) => LITERAL_NOVO.get(m) ?? m.split('-').map((w) => (/^\d+$/.test(w) ? w : LITERAL_NOVO.get(w) ?? partes(tr(w)).join('-'))).join('-'));
  return `${prefixoNovo}${saida.filter(Boolean).join('-')}${modsEn.map((m) => `--${m}`).join('')}`;
}
// lp- classes and animations the CSS inventory misses (keyframes, TSX-only classes)
const EXTRAS = existsSync(join(PASTA, 'classes-extra.txt'))
  ? readFileSync(join(PASTA, 'classes-extra.txt'), 'utf8').split(/\r?\n/).filter((l) => /^lp-/.test(l.trim())).map((l) => l.trim())
  : [];
const classes = [...new Set([...Object.keys(inv.classes), ...EXTRAS])].map((pt) => ({ pt, en: comporClasse(pt, 'kl-'), arquivos: inv.classes[pt] ?? [] }));
const tokens = Object.keys(inv.tokens).map((pt) => {
  if (TOKEN_MAO.has(pt)) return { pt, en: TOKEN_MAO.get(pt), arquivos: inv.tokens[pt] };
  const sem = pt.replace(/^--/, '');
  const lp = sem.startsWith('lp-');
  const en = '--' + (lp ? 'kl-' : '') + (lp ? sem.slice(3) : sem).split('-').map((w) => (/^\d+$/.test(w) ? w : partes(tr(w)).join('-'))).join('-');
  return { pt, en, arquivos: inv.tokens[pt] };
});
const dataAttr = Object.keys(inv.dataAttr).map((pt) => ({ pt, en: 'data-' + pt.slice(5).split('-').map((w) => partes(tr(w)).join('-')).join('-') }));

// ---------------------------------------------------------------- arquivos
const ARQ_MAO = new Map(lerTsv(join(PASTA, 'arquivos.tsv')).map(([pt, en]) => [pt, en]));
const nomeArq = (n) => ARQ_MAO.get(n) ?? EXPORT.get(n) ?? n;
const arquivos = inv.arquivos.map((pt) => {
  // each piece of the path: folder (Abas/) or file (Abas.tsx, datas.ts)
  const en = pt.split('/').map((parte) => {
    if (!parte) return parte;
    const m = /^(.+?)(\.(?:tsx|ts|css))?$/.exec(parte);
    return nomeArq(m[1]) + (m[2] ?? '');
  }).join('/');
  return { pt, en };
}).filter((a) => a.pt !== a.en);

// ---------------------------------------------------------------- collisions
function colisoes(lista, chave = 'en') {
  const m = new Map();
  for (const x of lista) { if (!m.has(x[chave])) m.set(x[chave], []); m.get(x[chave]).push(x.pt); }
  return [...m].filter(([, v]) => v.length > 1).map(([en, pts]) => ({ en, pts }));
}
const exportsLista = [...EXPORT].map(([pt, en]) => ({ pt, en, duvida: DUVIDA_EXPORT.has(pt) }));
// fields: it's only a conflict when two fields of the SAME type get the same name
function colisoesPorTipo() {
  const porTipo = new Map();
  for (const [pt, ondes] of Object.entries(inv.campos))
    for (const onde of ondes) {
      const tipo = onde.slice(0, onde.lastIndexOf('.'));
      if (!porTipo.has(tipo)) porTipo.set(tipo, []);
      porTipo.get(tipo).push(pt);
    }
  const novo = new Map(campos.map((c) => [c.pt, c.en]));
  const r = [];
  for (const [tipo, pts] of porTipo) {
    const m = new Map();
    for (const pt of pts) { const en = novo.get(pt); if (!m.has(en)) m.set(en, []); m.get(en).push(pt); }
    for (const [en, lista] of m) if (lista.length > 1) r.push({ tipo, en, pts: lista });
  }
  return r;
}

const tabela = {
  versao: '1.0.0',
  prefixo: { css: { de: 'lp-', para: 'kl-' }, armazenamento: { de: 'lp-preferencias', para: 'kl-preferences' } },
  pacote: { './estilos.css': './styles.css', './tokens.css': './tokens.css', './tailwind.css': './tailwind.css' },
  exports: Object.fromEntries(exportsLista.filter((e) => e.pt !== e.en).map((e) => [e.pt, e.en])),
  campos: Object.fromEntries(campos.filter((c) => c.pt !== c.en).map((c) => [c.pt, c.en])),
  literais: Object.fromEntries(literais.filter((c) => c.pt !== c.en).map((c) => [c.pt, c.en])),
  classes: Object.fromEntries(classes.map((c) => [c.pt, c.en])),
  tokens: Object.fromEntries(tokens.filter((c) => c.pt !== c.en).map((c) => [c.pt, c.en])),
  dataAttr: Object.fromEntries(dataAttr.filter((c) => c.pt !== c.en).map((c) => [c.pt, c.en])),
  arquivos: Object.fromEntries(arquivos.map((c) => [c.pt, c.en])),
  // text dictionary (messages): by path, since the same key can change differently per section
  mensagens: Object.fromEntries(lerTsv(join(PASTA, 'mensagens.tsv')).map(([pt, en]) => [pt, en])),
  placeholders: Object.fromEntries(lerTsv(join(PASTA, 'placeholders.tsv')).map(([pt, en]) => [pt, en])),
  // state classes kole adds next to its own (is-aberto → is-open)
  estados: Object.fromEntries(lerTsv(join(PASTA, 'estados.tsv')).map(([pt, en]) => [pt, en])),
};
writeFileSync(join(PASTA, 'migracao-1.0.json'), JSON.stringify(tabela, null, 2) + '\n');

const relatorio = {
  totais: Object.fromEntries(['exports', 'campos', 'literais', 'classes', 'tokens', 'dataAttr', 'arquivos'].map((k) => [k, Object.keys(tabela[k]).length])),
  colisoes: {
    exports: colisoes(exportsLista), campos: colisoesPorTipo(), classes: colisoes(classes), tokens: colisoes(tokens),
  },
  duvidas: {
    exports: exportsLista.filter((e) => e.duvida).map((e) => `${e.pt} → ${e.en}`),
    campos: campos.filter((c) => c.duvida).map((c) => `${c.pt} → ${c.en}`),
    literais: literais.filter((c) => c.duvida).map((c) => `${c.pt} → ${c.en}`),
  },
  dinamicas: inv.classesDinamicas,
};
writeFileSync(join(PASTA, 'revisao.json'), JSON.stringify(relatorio, null, 2) + '\n');
// ---------------------------------------------------------------- REVISAO.md
const NOTA_EXPORT = new Map(lerTsv(join(PASTA, 'exports.tsv')).map(([pt, , n = '']) => [pt, n]));
const NOTA_LIT = new Map(lerTsv(join(PASTA, 'literais.tsv')).map(([pt, , n = '']) => [pt, n]));
const NOTA_BLOCO = new Map(lerTsv(join(PASTA, 'blocos-css.tsv')).map(([pt, , n = '']) => [pt, n]));
const esc = (t) => String(t ?? '').replace(/\|/g, '\\|');
const c = (t) => (t ? '`' + esc(t) + '`' : '');
const tabelaMd = (cab, linhas) => [`| ${cab.join(' | ')} |`, `|${cab.map(() => '---').join('|')}|`, ...linhas.map((l) => `| ${l.join(' | ')} |`)].join('\n');
const notaLimpa = (n) => esc((n ?? '').replace(/^\?\s*/, ''));
const tiposDe = (pt) => (inv.campos[pt] ?? []).map((o) => o.slice(0, o.lastIndexOf('.'))).slice(0, 3).join(', ');
const md = [];
md.push('# Tabela de nomes da 1.0 — revisão',
  '',
  'Gerado por `node scripts/inventario-nomes.mjs && node scripts/compor-nomes.mjs`, a partir do código. Não edite este arquivo:',
  'corrija nos `.tsv` desta pasta e gere de novo. A tabela final, que o script de migração vai ler, é `migracao-1.0.json`.',
  '',
  '## Como revisar',
  '',
  '1. Comece pelas **decisões** logo abaixo (marcadas com `?`): são os nomes com mais de uma opção boa.',
  '2. Depois passe os olhos nas tabelas completas, sobretudo **componentes** e **props**, que é o que quem usa a biblioteca escreve.',
  '3. Para mudar um nome, edite o `.tsv` indicado em cada seção (`pt<TAB>en<TAB>nota`) e rode o comando de novo.',
  '',
  '| Arquivo | O que define |',
  '|---|---|',
  '| `exports.tsv` | componentes, tipos, funções e constantes (os `…Props` saem do componente) |',
  '| `campos.tsv` | props e campos de tipo com nome à mão (o resto sai do dicionário) |',
  '| `literais.tsv` | valores de prop (`tamanho="pequeno"` → `size="small"`) |',
  '| `palavras-*.tsv` | dicionário palavra a palavra, base de tudo o que não está à mão |',
  '| `blocos-css.tsv` | o bloco de cada classe (`lp-cartao` → `kl-kanban-card`) |',
  '| `tokens.tsv` | tokens CSS com nome à mão |',
  '| `arquivos.tsv` | pastas e arquivos que não são nome de export |',
  '',
  '## Regras usadas',
  '',
  '- Prefixo `lp-` → `kl-` (classes e tokens `--lp-*`); chave do navegador `lp-preferencias` → `kl-preferences` (a 1.0 lê a antiga).',
  '- Eventos no padrão do React: `ao` + verbo + nome → `on` + nome + verbo (`aoMudarAberto` → `onOpenChange`, `aoClicarDia` → `onDayClick`).',
  '- `…Inicial` → `default…` (`abertoInicial` → `defaultOpen`), como o `defaultValue` do React.',
  '- Nomes compostos invertem para a ordem do inglês (`rotuloBotao` → `buttonLabel`); verbo ou modificador na frente mantém a ordem (`mostrarRotulo` → `showLabel`, `maxCaracteres` → `maxChars`).',
  '- Modificador de classe montado do valor da prop usa o mesmo mapa dos valores (`lp-btn--secundario` → `kl-btn--secondary`).',
  '- Severidades iguais em props, classes e tokens: `pri` → `primary`, `destaque` → `accent`, `err` → `danger`, `ok` → `success`, `warn` → `warning`.',
  '- Siglas brasileiras ficam (CPF, CNPJ, CEP, CNH, RENAVAM); UF vira *state* nos nomes de componente e função.',
  '- O arquivo publicado `estilos.css` vira `styles.css`; a 1.0 mantém `./estilos.css` como apelido por uma versão.',
  '',
  '## Totais',
  '',
  tabelaMd(['Tipo', 'Nomes que mudam'], Object.entries(relatorio.totais).map(([k, v]) => [k, String(v)])),
  '',
  `Conflitos (dois nomes antigos virando o mesmo novo): exports ${relatorio.colisoes.exports.length}, campos no mesmo tipo ${relatorio.colisoes.campos.length}, classes ${relatorio.colisoes.classes.length}, tokens ${relatorio.colisoes.tokens.length}.`,
  '',
  '## Decisões para você',
  '',
  '### Componentes, tipos e funções (`exports.tsv`)',
  '',
  tabelaMd(['Hoje', 'Proposta', 'Por quê'], exportsLista.filter((e) => e.duvida).map((e) => [c(e.pt), c(e.en), notaLimpa(NOTA_EXPORT.get(e.pt))])),
  '',
  '### Props e campos (`campos.tsv` ou dicionário)',
  '',
  tabelaMd(['Hoje', 'Proposta', 'Onde', 'Nota'], campos.filter((x) => x.duvida).map((x) => [c(x.pt), c(x.en), esc(tiposDe(x.pt)), notaLimpa(x.nota ?? '')])),
  '',
  '### Valores de prop (`literais.tsv`)',
  '',
  tabelaMd(['Hoje', 'Proposta', 'Nota'], literais.filter((x) => x.duvida).map((x) => [c(x.pt), c(x.en), notaLimpa(NOTA_LIT.get(x.pt) ?? x.nota ?? '')])),
  '',
  '### Palavras do dicionário com dúvida (`palavras-*.tsv`)',
  '',
  tabelaMd(['Palavra', 'Proposta'], [...DUVIDA_PALAVRA].sort().map((p) => [c(p), c(PALAVRA.get(p))])),
  '',
  '## Tabelas completas',
  '',
  '### Componentes',
  '',
  tabelaMd(['Hoje', '1.0'], inv.exports.filter((e) => e.tipo === 'componente').map((e) => [c(e.nome), c(EXPORT.get(e.nome))])),
  '',
  '### Tipos, interfaces, funções e constantes',
  '',
  tabelaMd(['Hoje', '1.0', 'Tipo'], inv.exports.filter((e) => e.tipo !== 'componente' && !(e.nome.endsWith('Props') && nomesPt.has(e.nome.slice(0, -5)))).map((e) => [c(e.nome), c(EXPORT.get(e.nome)), e.tipo])),
  '',
  '### Props e campos',
  '',
  tabelaMd(['Hoje', '1.0', 'Onde (até 3)'], campos.filter((x) => x.pt !== x.en).map((x) => [c(x.pt), c(x.en), esc(tiposDe(x.pt))])),
  '',
  '### Valores de prop',
  '',
  tabelaMd(['Hoje', '1.0'], literais.filter((x) => x.pt !== x.en).map((x) => [c(x.pt), c(x.en)])),
  '',
  '### Blocos de classe CSS',
  '',
  'Cada classe é `kl-` + bloco + o resto traduzido palavra a palavra (a lista das 1.326 está em `migracao-1.0.json`).',
  '',
  tabelaMd(['Hoje', '1.0', 'Nota'], [...BLOCOS].map(([pt, en]) => [c('lp-' + pt), c('kl-' + en), esc(NOTA_BLOCO.get(pt))])),
  '',
  '### Tokens CSS',
  '',
  tabelaMd(['Hoje', '1.0'], tokens.filter((x) => x.pt !== x.en).map((x) => [c(x.pt), c(x.en)])),
  '',
  '### Atributos `data-*`',
  '',
  tabelaMd(['Hoje', '1.0'], dataAttr.filter((x) => x.pt !== x.en).map((x) => [c(x.pt), c(x.en)])),
  '',
  '### Classes montadas no código',
  '',
  'O script de migração avisa estas, em vez de trocar sozinho: o nome depende do valor da prop.',
  '',
  ...inv.classesDinamicas.map((d) => `- ${c(d)}`),
  '',
  '### Arquivos e pastas',
  '',
  tabelaMd(['Hoje', '1.0'], arquivos.map((x) => [c(x.pt), c(x.en)])),
  '');
writeFileSync(join(PASTA, 'REVISAO.md'), md.join('\n'));

console.log('ok', relatorio.totais, 'colisões:', Object.fromEntries(Object.entries(relatorio.colisoes).map(([k, v]) => [k, v.length])));
