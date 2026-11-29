// Builds the 1.0 name table from the inventory and the word dictionary
// (migracao/1.0/palavras-*.tsv), the hand-named exports
// (exports.tsv) and the hand corrections of fields and values (campos.tsv,
// literais.tsv). Generates migracao/1.0/migracao-1.0.json and the review report.
//   node scripts/name-inventory.mjs && node scripts/compose-names.mjs
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const FOLDER = join(ROOT, 'migracao/1.0');
const inv = JSON.parse(readFileSync(process.argv[2] ?? join(ROOT, 'migracao/1.0/inventario.json'), 'utf8'));

const lerTsv = (arq) =>
  existsSync(arq)
    ? readFileSync(arq, 'utf8').split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#')).map((l) => l.split('\t'))
    : [];

// ---------------------------------------------------------------- dictionary
const WORD = new Map();
const WORD_DOUBT = new Set();
for (const f of readdirSync(FOLDER).filter((f) => /^palavras-.*\.tsv$/.test(f)).sort())
  for (const [pt, en, note = ''] of lerTsv(join(FOLDER, f))) {
    WORD.set(pt, en === '=' ? pt : en);
    if (note.startsWith('?')) WORD_DOUBT.add(pt);
  }
const tr = (p) => WORD.get(p) ?? p;

const wrap = (n) => n.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2').split(/[\s_-]+/).filter(Boolean).map((p) => p.toLowerCase());
const camel = (ps) => ps.map((p, i) => (i ? p[0].toUpperCase() + p.slice(1) : p)).join('');
const pascal = (ps) => ps.map((p) => p[0].toUpperCase() + p.slice(1)).join('');
// multi-part English words in the dictionary (`inProgress`, `content-card`)
const parts = (en) => wrap(en);

// ---------------------------------------------------------------- exports
const EXPORT = new Map();
const DUVIDA_EXPORT = new Set();
for (const [pt, en, note = ''] of lerTsv(join(FOLDER, 'exports.tsv'))) {
  EXPORT.set(pt, en);
  if (note.startsWith('?')) DUVIDA_EXPORT.add(pt);
}
const ptNames = new Set(inv.exports.map((e) => e.nome));
for (const e of inv.exports)
  if (e.nome.endsWith('Props') && !EXPORT.has(e.nome) && ptNames.has(e.nome.slice(0, -5))) EXPORT.set(e.nome, EXPORT.get(e.nome.slice(0, -5)) + 'Props');

// ---------------------------------------------------------------- campos (camelCase)
const VERBS = new Set(['abrir', 'adicionar', 'alterar', 'alternar', 'ampliar', 'aplicar', 'arrastar', 'avisar', 'baixar', 'buscar', 'cancelar',
  'clicar', 'colorir', 'concluir', 'confiar', 'confirmar', 'consultar', 'copiar', 'decodificar', 'definir', 'dividir', 'editar', 'entrar',
  'enviar', 'escolher', 'esticar', 'excluir', 'exigir', 'expandir', 'falhar', 'fechar', 'filtrar', 'fixar', 'formatar', 'girar', 'herdar',
  'inscrever', 'interpolar', 'ir', 'ler', 'limpar', 'marcar', 'mostrar', 'mover', 'mudar', 'navegar', 'normalizar', 'ocultar', 'ordenar',
  'parar', 'passar', 'pesquisar', 'pular', 'quebrar', 'recarregar', 'recolher', 'recusar', 'registrar', 'remover', 'renomear', 'reordenar',
  'repetir', 'revelar', 'rolar', 'salvar', 'selecionar', 'soltar', 'somar', 'tentar', 'validar', 'voltar', 'ver', 'pode', 'aceitar']);
const KEEPS_PREFIXES = new Set(['max', 'min', 'sem', 'com', 'eh', 'is', 'somente', 'tela', 'nao', 'mais', 'ultimo', 'meio', 'super']);

function fieldCompose(name) {
  if (/^(aria|data)-|^on[A-Z]|^(children|className|style|id|key|ref|href|src|alt|type|name|title|placeholder|disabled|role|tabIndex)$/.test(name))
    return { en: name, regra: 'já em inglês' };
  let ws = wrap(name);
  let doubt = ws.some((w) => WORD_DOUBT.has(w));
  const note = doubt ? 'palavra em decisão: ' + ws.filter((w) => WORD_DOUBT.has(w)).join(', ') : '';
  // aoMudarAberto → onOpenChange ; aoClicarDia → onDayClick
  if (ws[0] === 'ao' && ws.length >= 2) {
    const verb = parts(tr(ws[1]));
    const rest = ws.slice(2).reverse().flatMap((w) => parts(tr(w)));
    return { en: 'on' + pascal([...rest, ...verb]), regra: 'evento ao… → on…', duvida: doubt, nota: note };
  }
  // abertoInicial → defaultOpen
  if (ws.at(-1) === 'inicial' && ws.length >= 2)
    return { en: camel(['default', ...ws.slice(0, -1).reverse().flatMap((w) => parts(tr(w)))]), regra: '…Inicial → default…', duvida: doubt, nota: note };
  // verb or modifier in front: keeps the order (mostrarRotulo → showLabel, maxCaracteres → maxChars)
  if (VERBS.has(ws[0]) || KEEPS_PREFIXES.has(ws[0]) || ws.length === 1)
    return { en: camel(ws.flatMap((w) => parts(tr(w)))), regra: ws.length === 1 ? 'palavra' : 'ordem mantida', duvida: doubt, nota: note };
  // substantivos compostos: inverte (rotuloBotao → buttonLabel, larguraColuna → columnWidth)
  return { en: camel(ws.reverse().flatMap((w) => parts(tr(w)))), regra: 'composto invertido', duvida: doubt, nota: note };
}

const HAND_FIELD = new Map(lerTsv(join(FOLDER, 'campos.tsv')).map(([pt, en, note = '']) => [pt, { en, nota: note }]));
// Fields the inventory misses (keys of exported `as const` objects, e.g. MASKS) come only from campos.tsv.
const fields = [...new Set([...Object.keys(inv.campos), ...HAND_FIELD.keys()])].map((pt) => {
  const m = HAND_FIELD.get(pt);
  const c = m ? { en: m.en, regra: 'à mão', duvida: m.nota.startsWith('?'), nota: m.nota } : fieldCompose(pt);
  return { pt, ...c, onde: (inv.campos[pt] ?? []).slice(0, 4) };
});

// ---------------------------------------------------------------- literals (prop values)
const LIT_MAO = new Map(lerTsv(join(FOLDER, 'literais.tsv')).map(([pt, en, note = '']) => [pt, { en, nota: note }]));
// Values the inventory misses (unions mixed with ReactNode, e.g. BreadcrumbSeparator) come only from literais.tsv.
const literalsKeys = [...new Set([...Object.keys(inv.literais), ...LIT_MAO.keys()])];
const literals = literalsKeys.map((pt) => {
  const m = LIT_MAO.get(pt);
  if (m) return { pt, en: m.en, regra: 'à mão', duvida: m.nota.startsWith('?'), nota: m.nota, onde: (inv.literais[pt] ?? []).slice(0, 4) };
  // camelCase (option key, field type): same rules as the fields
  if (/[a-z][A-Z]/.test(pt) && !pt.includes('-')) {
    const c = fieldCompose(pt);
    return { pt, en: c.en, regra: 'camelCase: ' + c.regra, duvida: c.duvida, onde: inv.literais[pt].slice(0, 4) };
  }
  const ws = pt.split('-');
  const en = ws.flatMap((w) => wrap(w).flatMap((x) => parts(tr(x)))).join('-');
  return { pt, en, regra: 'palavra a palavra', duvida: ws.some((w) => WORD_DOUBT.has(w)), onde: inv.literais[pt].slice(0, 4) };
});

// ---------------------------------------------------------------- CSS
const LITERAL_NOVO = new Map(literals.map((l) => [l.pt, l.en]));
// a class block that is a component name comes from its new name (lp-campo-mensagem → kl-message-input)
const BLOCKS = new Map(lerTsv(join(FOLDER, 'blocos-css.tsv')).map(([pt, en]) => [pt, en]));
const HAND_TOKEN = new Map(lerTsv(join(FOLDER, 'tokens.tsv')).map(([pt, en]) => [pt, en]));
function classCompose(cls, newPrefix) {
  // lp-bloco[-elemento][--modificador]
  const sem = cls.replace(/^lp-/, '');
  const [base, ...mods] = sem.split('--');
  let words = base.split('-');
  let result = [];
  // longest prefix of the base that is a component block
  for (let n = words.length; n >= 1; n--) {
    const cand = words.slice(0, n).join('-');
    if (BLOCKS.has(cand)) { result = [BLOCKS.get(cand)]; words = words.slice(n); break; }
  }
  result.push(...words.map((w) => (/^\d+$/.test(w) ? w : parts(tr(w)).join('-'))));
  // modifier built from the prop value (`lp-btn--${severidade}`): uses the value map
  const modsEn = mods.map((m) => LITERAL_NOVO.get(m) ?? m.split('-').map((w) => (/^\d+$/.test(w) ? w : LITERAL_NOVO.get(w) ?? parts(tr(w)).join('-'))).join('-'));
  return `${newPrefix}${result.filter(Boolean).join('-')}${modsEn.map((m) => `--${m}`).join('')}`;
}
// lp- classes and animations the CSS inventory misses (keyframes, TSX-only classes)
const EXTRAS = existsSync(join(FOLDER, 'classes-extra.txt'))
  ? readFileSync(join(FOLDER, 'classes-extra.txt'), 'utf8').split(/\r?\n/).filter((l) => /^lp-/.test(l.trim())).map((l) => l.trim())
  : [];
const classes = [...new Set([...Object.keys(inv.classes), ...EXTRAS])].map((pt) => ({ pt, en: classCompose(pt, 'kl-'), arquivos: inv.classes[pt] ?? [] }));
const tokens = Object.keys(inv.tokens).map((pt) => {
  if (HAND_TOKEN.has(pt)) return { pt, en: HAND_TOKEN.get(pt), arquivos: inv.tokens[pt] };
  const sem = pt.replace(/^--/, '');
  const lp = sem.startsWith('lp-');
  const en = '--' + (lp ? 'kl-' : '') + (lp ? sem.slice(3) : sem).split('-').map((w) => (/^\d+$/.test(w) ? w : parts(tr(w)).join('-'))).join('-');
  return { pt, en, arquivos: inv.tokens[pt] };
});
const dataAttr = Object.keys(inv.dataAttr).map((pt) => ({ pt, en: 'data-' + pt.slice(5).split('-').map((w) => parts(tr(w)).join('-')).join('-') }));

// ---------------------------------------------------------------- arquivos
const HAND_FILE = new Map(lerTsv(join(FOLDER, 'arquivos.tsv')).map(([pt, en]) => [pt, en]));
const fileName = (n) => HAND_FILE.get(n) ?? EXPORT.get(n) ?? n;
const files = inv.arquivos.map((pt) => {
  // each piece of the path: folder (Abas/) or file (Abas.tsx, datas.ts)
  const en = pt.split('/').map((share) => {
    if (!share) return share;
    const m = /^(.+?)(\.(?:tsx|ts|css))?$/.exec(share);
    return fileName(m[1]) + (m[2] ?? '');
  }).join('/');
  return { pt, en };
}).filter((a) => a.pt !== a.en);

// ---------------------------------------------------------------- collisions
function collisions(list, key = 'en') {
  const m = new Map();
  for (const x of list) { if (!m.has(x[key])) m.set(x[key], []); m.get(x[key]).push(x.pt); }
  return [...m].filter(([, v]) => v.length > 1).map(([en, pts]) => ({ en, pts }));
}
const exportsLista = [...EXPORT].map(([pt, en]) => ({ pt, en, duvida: DUVIDA_EXPORT.has(pt) }));
// fields: it's only a conflict when two fields of the SAME type get the same name
function collisionsByType() {
  const byType = new Map();
  for (const [pt, locations] of Object.entries(inv.campos))
    for (const where of locations) {
      const type = where.slice(0, where.lastIndexOf('.'));
      if (!byType.has(type)) byType.set(type, []);
      byType.get(type).push(pt);
    }
  const next = new Map(fields.map((c) => [c.pt, c.en]));
  const r = [];
  for (const [type, pts] of byType) {
    const m = new Map();
    for (const pt of pts) { const en = next.get(pt); if (!m.has(en)) m.set(en, []); m.get(en).push(pt); }
    for (const [en, list] of m) if (list.length > 1) r.push({ tipo: type, en, pts: list });
  }
  return r;
}

const table = {
  versao: '1.0.0',
  prefixo: { css: { de: 'lp-', para: 'kl-' }, armazenamento: { de: 'lp-preferencias', para: 'kl-preferences' } },
  pacote: { './estilos.css': './styles.css', './tokens.css': './tokens.css', './tailwind.css': './tailwind.css' },
  exports: Object.fromEntries(exportsLista.filter((e) => e.pt !== e.en).map((e) => [e.pt, e.en])),
  campos: Object.fromEntries(fields.filter((c) => c.pt !== c.en).map((c) => [c.pt, c.en])),
  literais: Object.fromEntries(literals.filter((c) => c.pt !== c.en).map((c) => [c.pt, c.en])),
  classes: Object.fromEntries(classes.map((c) => [c.pt, c.en])),
  tokens: Object.fromEntries(tokens.filter((c) => c.pt !== c.en).map((c) => [c.pt, c.en])),
  dataAttr: Object.fromEntries(dataAttr.filter((c) => c.pt !== c.en).map((c) => [c.pt, c.en])),
  arquivos: Object.fromEntries(files.map((c) => [c.pt, c.en])),
  // text dictionary (messages): by path, since the same key can change differently per section
  mensagens: Object.fromEntries(lerTsv(join(FOLDER, 'mensagens.tsv')).map(([pt, en]) => [pt, en])),
  placeholders: Object.fromEntries(lerTsv(join(FOLDER, 'placeholders.tsv')).map(([pt, en]) => [pt, en])),
  // state classes kole adds next to its own (is-aberto → is-open)
  estados: Object.fromEntries(lerTsv(join(FOLDER, 'estados.tsv')).map(([pt, en]) => [pt, en])),
  // kole-laravel: Blade components with no React export (the others come from `exports`)
  blade: Object.fromEntries(lerTsv(join(FOLDER, 'blade.tsv')).map(([pt, en]) => [pt, en])),
  // named slots of the kole-laravel components (<x-slot:acoes> → <x-slot:actions>)
  bladeSlots: Object.fromEntries(lerTsv(join(FOLDER, 'slots.tsv')).map(([pt, en]) => [pt, en])),
  // Blade components whose name doesn't change in 1.0 (<x-kole::avatar>, card, badge…)
  bladeIguais: [...new Set([...exportsLista.filter((e) => e.pt === e.en && /^[A-Z]/.test(e.pt) && !/Props$/.test(e.pt)).map((e) => e.pt.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()), 'toasts'])].sort(),
};
// kole-laravel: data-* attributes of the views and kole.js, and the Blade-only classes
Object.assign(table.dataAttr, Object.fromEntries(lerTsv(join(FOLDER, 'data-attr.tsv')).map(([pt, en]) => [pt, en])));
Object.assign(table.classes, Object.fromEntries(lerTsv(join(FOLDER, 'classes-blade.tsv')).map(([pt, en]) => [pt, en])));
writeFileSync(join(FOLDER, 'migracao-1.0.json'), JSON.stringify(table, null, 2) + '\n');

const report = {
  totais: Object.fromEntries(['exports', 'campos', 'literais', 'classes', 'tokens', 'dataAttr', 'arquivos'].map((k) => [k, Object.keys(table[k]).length])),
  colisoes: {
    exports: collisions(exportsLista), campos: collisionsByType(), classes: collisions(classes), tokens: collisions(tokens),
  },
  duvidas: {
    exports: exportsLista.filter((e) => e.duvida).map((e) => `${e.pt} → ${e.en}`),
    campos: fields.filter((c) => c.duvida).map((c) => `${c.pt} → ${c.en}`),
    literais: literals.filter((c) => c.duvida).map((c) => `${c.pt} → ${c.en}`),
  },
  dinamicas: inv.classesDinamicas,
};
writeFileSync(join(FOLDER, 'revisao.json'), JSON.stringify(report, null, 2) + '\n');
// ---------------------------------------------------------------- REVISAO.md
const NOTA_EXPORT = new Map(lerTsv(join(FOLDER, 'exports.tsv')).map(([pt, , n = '']) => [pt, n]));
const NOTA_LIT = new Map(lerTsv(join(FOLDER, 'literais.tsv')).map(([pt, , n = '']) => [pt, n]));
const BLOCK_NOTE = new Map(lerTsv(join(FOLDER, 'blocos-css.tsv')).map(([pt, , n = '']) => [pt, n]));
const esc = (t) => String(t ?? '').replace(/\|/g, '\\|');
const c = (t) => (t ? '`' + esc(t) + '`' : '');
const mdTable = (header, rows) => [`| ${header.join(' | ')} |`, `|${header.map(() => '---').join('|')}|`, ...rows.map((l) => `| ${l.join(' | ')} |`)].join('\n');
const cleanNote = (n) => esc((n ?? '').replace(/^\?\s*/, ''));
const typesOf = (pt) => (inv.campos[pt] ?? []).map((o) => o.slice(0, o.lastIndexOf('.'))).slice(0, 3).join(', ');
const md = [];
md.push('# Tabela de nomes da 1.0 — revisão',
  '',
  'Gerado por `node scripts/name-inventory.mjs && node scripts/compose-names.mjs`, a partir do código. Não edite este arquivo:',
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
  mdTable(['Tipo', 'Nomes que mudam'], Object.entries(report.totais).map(([k, v]) => [k, String(v)])),
  '',
  `Conflitos (dois nomes antigos virando o mesmo novo): exports ${report.colisoes.exports.length}, campos no mesmo tipo ${report.colisoes.campos.length}, classes ${report.colisoes.classes.length}, tokens ${report.colisoes.tokens.length}.`,
  '',
  '## Decisões para você',
  '',
  '### Componentes, tipos e funções (`exports.tsv`)',
  '',
  mdTable(['Hoje', 'Proposta', 'Por quê'], exportsLista.filter((e) => e.duvida).map((e) => [c(e.pt), c(e.en), cleanNote(NOTA_EXPORT.get(e.pt))])),
  '',
  '### Props e campos (`campos.tsv` ou dicionário)',
  '',
  mdTable(['Hoje', 'Proposta', 'Onde', 'Nota'], fields.filter((x) => x.duvida).map((x) => [c(x.pt), c(x.en), esc(typesOf(x.pt)), cleanNote(x.nota ?? '')])),
  '',
  '### Valores de prop (`literais.tsv`)',
  '',
  mdTable(['Hoje', 'Proposta', 'Nota'], literals.filter((x) => x.duvida).map((x) => [c(x.pt), c(x.en), cleanNote(NOTA_LIT.get(x.pt) ?? x.nota ?? '')])),
  '',
  '### Palavras do dicionário com dúvida (`palavras-*.tsv`)',
  '',
  mdTable(['Palavra', 'Proposta'], [...WORD_DOUBT].sort().map((p) => [c(p), c(WORD.get(p))])),
  '',
  '## Tabelas completas',
  '',
  '### Componentes',
  '',
  mdTable(['Hoje', '1.0'], inv.exports.filter((e) => e.tipo === 'componente').map((e) => [c(e.nome), c(EXPORT.get(e.nome))])),
  '',
  '### Tipos, interfaces, funções e constantes',
  '',
  mdTable(['Hoje', '1.0', 'Tipo'], inv.exports.filter((e) => e.tipo !== 'componente' && !(e.nome.endsWith('Props') && ptNames.has(e.nome.slice(0, -5)))).map((e) => [c(e.nome), c(EXPORT.get(e.nome)), e.tipo])),
  '',
  '### Props e campos',
  '',
  mdTable(['Hoje', '1.0', 'Onde (até 3)'], fields.filter((x) => x.pt !== x.en).map((x) => [c(x.pt), c(x.en), esc(typesOf(x.pt))])),
  '',
  '### Valores de prop',
  '',
  mdTable(['Hoje', '1.0'], literals.filter((x) => x.pt !== x.en).map((x) => [c(x.pt), c(x.en)])),
  '',
  '### Blocos de classe CSS',
  '',
  'Cada classe é `kl-` + bloco + o resto traduzido palavra a palavra (a lista das 1.326 está em `migracao-1.0.json`).',
  '',
  mdTable(['Hoje', '1.0', 'Nota'], [...BLOCKS].map(([pt, en]) => [c('lp-' + pt), c('kl-' + en), esc(BLOCK_NOTE.get(pt))])),
  '',
  '### Tokens CSS',
  '',
  mdTable(['Hoje', '1.0'], tokens.filter((x) => x.pt !== x.en).map((x) => [c(x.pt), c(x.en)])),
  '',
  '### Atributos `data-*`',
  '',
  mdTable(['Hoje', '1.0'], dataAttr.filter((x) => x.pt !== x.en).map((x) => [c(x.pt), c(x.en)])),
  '',
  '### Classes montadas no código',
  '',
  'O script de migração avisa estas, em vez de trocar sozinho: o nome depende do valor da prop.',
  '',
  ...inv.classesDinamicas.map((d) => `- ${c(d)}`),
  '',
  '### Arquivos e pastas',
  '',
  mdTable(['Hoje', '1.0'], files.map((x) => [c(x.pt), c(x.en)])),
  '');
writeFileSync(join(FOLDER, 'REVISAO.md'), md.join('\n'));

console.log('ok', report.totais, 'colisões:', Object.fromEntries(Object.entries(report.colisoes).map(([k, v]) => [k, v.length])));
