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
 * - `pages/<area>.ts`: demo screens, by menu group (`general`, `tables`,
 *   `ui`, `advanced`, `apps`, `finance`, `site`, `error`).
 * - `docs/<area>.ts`: documentation: `guides` (Installation, Theme… and the `common` of
 *   DocPage/PropsTable/Example) and one area per component category
 *   (`actions`, `forms`, `data`, `feedback`, `navigation`, `screens`).
 *
 * The files in `en/` and `es/` have the same split and are typed by the matching
 * pt-BR file: a key that doesn't exist here is a type error there.
 *
 * ## Key convention
 *
 * - `menu.*`: `menu.sections.<section>` is the section title, `menu.items.<item>`
 *   each demo link and `menu.docs.*` the documentation part. The `label` in
 *   demo/nav.ts and demo/docs/nav.ts stays the pt-BR text and must equal
 *   the one here (the test in tests/visual/demo.spec.ts checks it).
 * - `pages.<screen>.title|sections|texts`: demo screens (orders, profile,
 *   finances…). `title` is the PageHeader's (or the Form's); `sections.<name>`
 *   the titles of Block, Card and FormSection legends; `texts.<name>` the
 *   rest (labels, paragraphs, messages, toasts). `<name>` comes from the first
 *   words of the English text, in camelCase.
 * - `docs.<page>.title|sections|texts`: documentation pages, in the same
 *   format. `<page>` is the slug in camelCase (`text-field` → `textField`);
 *   in the guides' `sections`, the key is the `<Section>`'s `id` in camelCase
 *   (`first-screen` → `firstScreen`); `texts.summary` is the header summary
 *   and `texts.description` the index's short line.
 *
 * Each leaf is a text (with `{value}` to interpolate) or a plural in the
 * library's `Plural` format (`{ one, other }`, with `{n}` already formatted in the
 * language).
 *
 * ## Markup inside the text
 *
 * A paragraph with highlighted parts stays in a single key, with markup, and the
 * page uses `rich(t('…'))` (demo/i18n/rich.tsx): the part in backticks becomes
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
 * (demo/i18n/keys.types.ts): there's no key without a pt-BR text.
 *
 * ## How to translate a page
 *
 * 1. Add the texts to the area's file, under the page key. E.g. the section
 *    "1. Instalar o pacote" of the Installation guide
 *    (`<Section id="install" title="1. Instalar o pacote">`) becomes
 *    `docs.installation.sections.install: '1. Instalar o pacote'` in
 *    `docs/guides.ts`.
 * 2. On the page, swap the text for the key:
 *    `const { t } = useT();` (demo/i18n/useT.ts) and
 *    `<Section id="install" title={t('docs.installation.sections.install')}>`.
 *    Plural: `tp('docs.index.texts.summary', total)`. Outside a component
 *    (render function, data): take `t` as a parameter, or use
 *    `translate`/`translatePlural` (demo/i18n/translate.ts).
 * 3. Translate the same key in `en/` and `es/` (it can wait).
 * 4. Check: `npm run typecheck`, and the page in the three languages via the topbar
 *    picker. In pt-BR the text must come out the same as before.
 *
 * Sample data (products, tasks, transactions, assistant answers)
 * stays in pt-BR in the code and is translated by the text itself, in the
 * `<language>/content.ts` table, with `useT()`'s `tc()` (see content.ts). Proper
 * names (people, companies, cities) don't go into the table.
 *
 * Stays in pt-BR on purpose: the sample data inside the examples' code
 * (demo/docs/examples, which the page shows as code). The CHANGELOG has its
 * translations in CHANGELOG.en.md and CHANGELOG.es.md, at the root.
 *
 * Data only: the visual test imports the menu in Node, without React or CSS.
 */
import { menu } from './menu';
import { generalPages } from './pages/general';
import { tablesPages } from './pages/tables';
import { uiPages } from './pages/ui';
import { advancedPages } from './pages/advanced';
import { appsPages } from './pages/apps';
import { financePages } from './pages/finance';
import { clmsPages } from './pages/clms';
import { examsAppPages } from './pages/examsApp';
import { sitePages } from './pages/site';
import { errorPages } from './pages/error';
import { guidesDocs } from './docs/guides';
import { actionsDocs } from './docs/actions';
import { formsDocs } from './docs/forms';
import { dataDocs } from './docs/data';
import { feedbackDocs } from './docs/feedback';
import { navigationDocs } from './docs/navigation';
import { screensDocs } from './docs/screens';

export const demoTextsPtBR = {
  menu,
  pages: { ...generalPages, ...tablesPages, ...uiPages, ...advancedPages, ...appsPages, ...financePages, ...clmsPages, ...examsAppPages, ...sitePages, ...errorPages },
  docs: { ...guidesDocs, ...actionsDocs, ...formsDocs, ...dataDocs, ...feedbackDocs, ...navigationDocs, ...screensDocs },
};
