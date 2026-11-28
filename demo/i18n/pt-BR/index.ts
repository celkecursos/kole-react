/**
 * Demo texts in pt-BR: the SOURCE. Every key is born here; `en/` and `es/` are
 * partial and whatever's missing in them comes out in Portuguese.
 *
 * ## Where each text lives
 *
 * Each language's dictionary is a folder with one file per area, joined
 * in this index:
 *
 * - `menu.ts`: the side menu (`menu.*`).
 * - `paginas/<area>.ts`: demo screens, by menu group (`geral`, `tabelas`,
 *   `ui`, `avancado`, `apps`, `financas`, `site`, `erro`).
 * - `docs/<area>.ts`: documentation: `guias` (Installation, Theme… and the `comum` of
 *   PaginaDoc/TabelaProps/Exemplo) and one area per component category
 *   (`acoes`, `formularios`, `dados`, `feedback`, `navegacao`, `telas`).
 *
 * The files in `en/` and `es/` have the same split and are typed by the matching
 * pt-BR file: a key that doesn't exist here is a type error there.
 *
 * ## Key convention
 *
 * - `menu.*`: `menu.secoes.<secao>` is the section title, `menu.itens.<item>`
 *   each demo link and `menu.docs.*` the documentation part. The `label` in
 *   demo/nav.ts and demo/docs/nav.ts stays the pt-BR text and must equal
 *   the one here (the test in tests/visual/demo.spec.ts checks it).
 * - `paginas.<tela>.titulo|secoes|textos`: demo screens (orders, profile,
 *   finances…). `titulo` is the PageHeader's (or the Form's); `secoes.<nome>`
 *   the titles of Bloco, Card and FormSection legends; `textos.<nome>` the
 *   rest (labels, paragraphs, messages, toasts).
 * - `docs.<pagina>.titulo|secoes|textos`: documentation pages, in the same
 *   format. `<pagina>` is the slug in camelCase (`campo-texto` → `campoTexto`);
 *   in `secoes`, the key is the `<Secao>`'s `id` in camelCase
 *   (`primeira-tela` → `primeiraTela`); `textos.resumo` is the header summary.
 *
 * Each leaf is a text (with `{valor}` to interpolate) or a plural in the
 * library's `Plural` format (`{ one, other }`, with `{n}` already formatted in the
 * language).
 *
 * ## Markup inside the text
 *
 * A paragraph with highlighted parts stays in a single key, with markup, and the
 * page uses `rico(t('…'))` (demo/i18n/rico.tsx): the part in backticks becomes
 * inline code (the documentation's `<C>`), and `<strong>`, `<em>`, `<code>`,
 * `<b>`, `<small>`, `<kbd>`, `<br/>` become the tags themselves. That way the translation
 * can change the word order without breaking the highlight. Text touching
 * an element (link, value) stays in pieces; the edge space is pt-BR's.
 *
 * ## Fallback
 *
 * A key missing in `en`/`es` (or a language without a dictionary) comes from pt-BR: you
 * can extract a page's texts now and translate later, without anything
 * breaking. A key missing HERE is a type error in `npm run typecheck`
 * (demo/i18n/chaves.tipos.ts): there's no key without a pt-BR text.
 *
 * ## How to translate a page
 *
 * 1. Add the texts to the area's file, under the page key. E.g. the section
 *    "1. Instalar o pacote" of the Installation guide
 *    (`<Secao id="instalar" titulo="1. Instalar o pacote">`) becomes
 *    `docs.instalacao.secoes.instalar: '1. Instalar o pacote'` in
 *    `docs/guias.ts`.
 * 2. On the page, swap the text for the key:
 *    `const { t } = useT();` (demo/i18n/useT.ts) and
 *    `<Secao id="instalar" titulo={t('docs.instalacao.secoes.instalar')}>`.
 *    Plural: `tp('docs.indice.textos.resumo', total)`. Outside a component
 *    (render function, data): take `t` as a parameter, or use
 *    `traduzir`/`traduzirPlural` (demo/i18n/traduzir.ts).
 * 3. Translate the same key in `en/` and `es/` (it can wait).
 * 4. Check: `npm run typecheck`, and the page in the three languages via the topbar
 *    picker. In pt-BR the text must come out the same as before.
 *
 * Sample data (products, tasks, transactions, assistant answers)
 * stays in pt-BR in the code and is translated by the text itself, in the
 * `<idioma>/conteudo.ts` table, with `useT()`'s `tc()` (see conteudo.ts). Proper
 * names (people, companies, cities) don't go into the table.
 *
 * Stays in pt-BR on purpose: the sample data inside the examples' code
 * (demo/docs/exemplos, which the page shows as code). The CHANGELOG has its
 * translations in CHANGELOG.en.md and CHANGELOG.es.md, at the root.
 *
 * Data only: the visual test imports the menu in Node, without React or CSS.
 */
import { menu } from './menu';
import { paginasGeral } from './paginas/geral';
import { paginasTabelas } from './paginas/tabelas';
import { paginasUi } from './paginas/ui';
import { paginasAvancado } from './paginas/avancado';
import { paginasApps } from './paginas/apps';
import { paginasFinancas } from './paginas/financas';
import { paginasSite } from './paginas/site';
import { paginasErro } from './paginas/erro';
import { docsGuias } from './docs/guias';
import { docsAcoes } from './docs/acoes';
import { docsFormularios } from './docs/formularios';
import { docsDados } from './docs/dados';
import { docsFeedback } from './docs/feedback';
import { docsNavegacao } from './docs/navegacao';
import { docsTelas } from './docs/telas';

export const textosDemoPtBR = {
  menu,
  paginas: { ...paginasGeral, ...paginasTabelas, ...paginasUi, ...paginasAvancado, ...paginasApps, ...paginasFinancas, ...paginasSite, ...paginasErro },
  docs: { ...docsGuias, ...docsAcoes, ...docsFormularios, ...docsDados, ...docsFeedback, ...docsNavegacao, ...docsTelas },
};
