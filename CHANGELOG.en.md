# Changelog

## 1.4.0

- `ArticleContent`: tables from the text (an editor's HTML) get their own
  style: header row in the `--thead-*` colors, a line between rows, and a wide
  table scrolls sideways instead of widening the column.
- `ContentCard` in the `row` format accepts `media`: a 16:9 photo in a first
  column, on the left of the text (on top on a phone), with the `aside` still
  on the right.
- Icons `book-open` and `newspaper`.
- `Form`: on a phone, the side menu (`menu`) takes the full width instead of
  shrinking to the width of its text.
- `Tooltip`: near the edge of the screen, the tip no longer wraps word by word:
  it uses the width of its text (up to 18rem) and slides back into the screen,
  with the arrow still pointing at the target.
- `FilterBar`: on a phone, each field takes the whole line.

## 1.3.2

- `SectionHeader` with an `action`: the action shrinks to the available width.
  On a phone, a `SearchInput` in the action (the field + the Search button)
  overflowed the edge of the screen.

## 1.3.1

- `CodeBlock` inside a `Message`: the code is back to the block's size. In
  1.3.0 the `.kl-message-content code` rule (0.92em) won over the `CodeBlock`
  one because of the CSS order in the build; now the `CodeBlock` rule is more
  specific and doesn't depend on the order.

## 1.3.0

- Syntax highlighting colors: `--code-*` tokens (light and dark, 4.5:1 or
  more against `--code-bg`) for the `.token.*` classes (the names Prism
  writes), in `CodeBlock` and in the code of `ArticleContent`. kole still has
  no highlighter: `setCodeHighlighter(fn)` registers the app's one (it gets
  each `<code>`; registered later, it colors the blocks already on screen).
  Without one, kole uses `window.Prism.highlightElement` if Prism is on the
  page.
- `ArticleContent`: `html` prop for the text saved by an editor (already
  sanitized by the app). Each `pre > code` of the text, in `html` or in JSX,
  gets the `CodeBlock` layout (language from the `language-*` class, Copy
  button, scroll); `codeBlocks={false}` turns it off. A long line of code no
  longer widens the page (the article shrinks with the column), and inline
  `code` in a paragraph has its own style.
- `CodeBlock` when printing: no Copy button, and long lines wrap.
- Demo: Code block page (Components).

## 1.2.0

- `PageHeader`: `onBack` shows the round back button (arrow) before the icon,
  as in `Form` and `Tabs`. The `.kl-back` style moved to the `PageHeader` CSS.
- `AppShell`: a long name or e-mail in the top bar profile and in the account
  menu header ends with an ellipsis (the full text is in the `title`); the
  profile button is at most 17rem wide and the account menu, 22rem. The avatar
  and the caret don't shrink.

## 1.1.0

Components for course platforms and the CLMS solution in the demo.

- `AppShell` with `footer`: the form page (`Form`) and the page `Tabs` no
  longer scroll by the footer's height when the content is short. The shell
  measures the footer into `--footer-h` and the full-height pages subtract it.
- `VideoPlayer`: HTML5 video player with its own controls (play, time,
  volume, speed, captions, picture-in-picture and full screen), keyboard
  shortcuts, resume where you left off, and an exported `formatVideoTime`.
  Captions sit above the control bar. Vimeo mode (`provider="vimeo"`, or a
  vimeo.com `src`): Vimeo's player in the same frame, with `onEnded`,
  `onProgress`, `resumeKey` and `startAt` through the player's messages (no
  SDK); `vimeoPlayerUrl` exported. Each lesson chooses whether the video comes
  from S3 or Vimeo.
- `CourseCard`: course card with image, progress, badge and action.
- `LessonList`: modules and lessons with duration, current lesson, watched
  lessons and per-module progress; `action` puts a button of its own at the
  end of the lesson's line (e.g. reset the views), icon only, with a tooltip.
- `PasswordField`: `requirements` shows the list of the `policy` rules under
  the field, each item lighting up as the person types. `PasswordPolicy` gets
  `max` (longest length) and `symbols` (the symbols the server accepts; they
  add the "Latin alphabet only" item and validation refuses other
  characters). `passwordRequirements` exported.
- `VideoPlayer`: `resumeAt` (seconds) resumes from a position the app keeps
  (e.g. per student and lesson in the database); it wins over the browser's
  `resumeKey`. "From the start" calls `onProgress(0, …)`, so the app can
  clear its position.
- `QaList`: questions and answers (class forum) with author, relative date,
  attachments and the instructor's answer highlighted; `answerAccept` lets
  the answer carry one file (`onAnswer` gets it).
- `LoginScreen`: `beforeSubmit` puts content inside the form, right before
  the Sign in button (e.g. a captcha shown only after failed attempts).
  `codeActions` puts links below the code in the two-step dialog (e.g. "Use a
  recovery code"), and `trustDeviceHint` replaces the hint of "Trust this device"
  (e.g. "for 30 days").
- `PermissionMatrix`: roles × permissions matrix, grouped, with a locked role,
  whole-group toggle and an `onChange` that tells what changed.
- `LoginScreen`:
  - `defaultUser` and `defaultPassword` fill in the form (demo and staging
    accounts);
  - `children` replaces the sign-in form with another one in the same frame
    (sign-up, forgot password, new password), and `onLogin` becomes optional
    when the form comes through `children`.
- New icons: `archive`, `archive-restore`, `volume-x`, `captions`,
  `picture-in-picture-2` and `rotate-ccw`.
- Demo:
  - Solutions > CLMS: Student area (my courses, lessons, lesson with the bar
    above the video, materials (source code and links) and a lesson list
    that hides, forum, certificates, terms and
    profile), Admin (dashboard, users with filters
    and PDF/CSV, details, sign-up, roles, permissions and course with
    modules), Email (machines, sequence, contacts, tags, automated actions
    and servers), Import (steps with progress) and Videos (analysis, Vimeo
    download and S3 upload), with the system switcher at the top;
  - Site: the pages are grouped (Sample site, Blog, Courses, Legal, Login and
    Error), with the sign-up, forgot password and new password screens;
  - Site > Courses: "Course in HTML", with and without the countdown — the
    sales page when each course has its own HTML (as in the current site). The
    CSS uses that HTML's class names (`course-wrapper`, `course-content-item`,
    `accordion-button`…), so content already saved gets the new look without
    being rewritten; countdown and FAQ without `onclick`;
  - the demo login uses email and comes filled in.

## 1.0.2

- `Money`: amounts with `type="income"`/`"expense"` (or `colorize`) are green
  and red again. 1.0.0 generated the `kl-money--entrada` and `kl-money--saida`
  classes, which the CSS doesn't have (it uses `kl-money--income` and
  `kl-money--expense`).
- `CurrencyField`: `currency` prop (ISO 4217 code, default `BRL`) for
  dollar, euro and other currencies. The symbol follows the language (`US$` in
  pt-BR, `$` in en).
- `SelectField`: `withSearch="panel"` puts the search at the top of the open
  list, with the match underlined (`withSearch` still takes `true`).
- `Heatmap`: the empty cell's text follows the language.
- Docs: real, dollar and euro example on the `Money` page.

## 1.0.1

Fixes to 1.0.0 and the `kole-migrate` table with the `kole-laravel` 1.0
names.

- `CheckboxField`: the `switch` appearance class is `kl-check--switch`
  (1.0.0 shipped `kl-check--key`, and the table changed `chave` to `key`).
  `aparencia="chave"` migrates to `appearance="switch"`.
- `Form`: the CSS variable for the number of columns is `--kl-columns` (it
  had stayed `--kl-colunas`).
- `kole-migrate` on Blade views, for apps with `kole-laravel`:
  - the table has the components, props and slots that only exist in Laravel
    (`pagina` → `page`, `tabela-ordenar` → `table-sort`, `metodo` →
    `method`, `voltar` → `back`, `<x-slot:acoes>` →
    `<x-slot:actions>`…), the `data-lp-*` → `data-kl-*` attributes and the
    Blade-only classes (`lp-so-movel` → `kl-mobile-only`, `lp-colunas-N` →
    `kl-columns-N`…);
  - changes values and array keys in bound props
    (`:severidade="$ativo ? 'ok' : 'neutra'"`,
    `:ambiente="['rotulo' => 'Homologação']"`), state classes inside a kole
    component (`is-destaque` → `is-featured`) and the closing
    `</x-slot:…>`;
  - reads attributes with `>` inside the quotes (`:itens="['a' => 1]"`);
  - no longer flags the components whose names don't change (`avatar`,
    `card`, `badge`, `status`, `form`, `toasts`), nor warns that it
    couldn't find `@celke/kole-react` in a Blade-only app;
  - kole classes inside regular expressions are changed too.
- The migration guides explain how to migrate an Inertia + Blade app together
  with `kole-laravel` 1.0.

## 1.0.0

The API moves to English: components, props, prop values, CSS classes,
tokens, files, the text keys and the key saved in the browser. Behavior
doesn't change, and visuals only change in the header of form pages (see
below). The texts the library shows remain in three languages, and the default
is still `en`.

**How to migrate:** with the app working on 0.7, on a clean branch, run in the
app's root (it reads the 0.7 types to know what belongs to kole):

```sh
npx -p @celke/kole-react@1 kole-migrate                 # dry run: lists what would change
npx -p @celke/kole-react@1 kole-migrate --write         # applies it
npm install @celke/kole-react@1                         # only afterwards
npx kole-migrate --types --write                        # second pass, with 1.0
```

Then fix what the script lists under "To check by hand" and run the typecheck
and the build: TypeScript points out what the script can't see. Options:
`--report file.json` (report), `--table` (another table), `--quiet`.
Full guide, with what to check by hand and a prompt for an AI assistant:
[MIGRACAO-1.0.en.md](MIGRACAO-1.0.en.md).

**An app that also uses `kole-laravel`** (Inertia + Blade): wait for the
`kole-laravel` release with the same renaming. It still uses the `lp-` classes
and the `lp-preferencias` key, and kole-react 1.0 changes the classes in the
`.blade.php` files too and deletes the old key: the Blade screens would lose
their styling and the chosen theme.

Changes that may affect those already using the library:

- English names, from the `migracao/1.0/migracao-1.0.json` table (the same one
  `kole-migrate` uses): 494 exports (`Botao` → `Button`, `Estrutura` →
  `AppShell`, `CampoTexto` → `TextField`, `ProvedorUi` → `UiProvider`,
  `useTextos` → `useMessages`, `formatarMoeda` → `formatCurrency`…), 511 props
  and fields (`rotulo` → `label`, `aoMudar` → `onChange`, `idiomaInicial` →
  `defaultLanguage`, `textos` → `messages`…) and 206 prop values
  (`severity="secundario"` → `"secondary"`, `tamanho="pequeno"` →
  `size="small"`…).
- CSS: the class prefix changed from `lp-` to `kl-` (1,379 classes, with
  English names: `lp-campo` → `kl-field`), tokens are now English
  (`--pri` → `--primary`, `--graf-1` → `--chart-1`, `--site-escuro-ink` →
  `--site-dark-ink`; 175 in total) and so are the `data-*` attributes
  (`data-cor` → `data-color`, `data-estado` → `data-state`, with English
  values). So are the state classes kole adds next to its own (`is-aberto` →
  `is-open`, `is-ativo` → `is-active`, `tem-icone` → `has-icon`; 72 in total).
  App CSS targeting kole classes or tokens needs the same change
  (`kole-migrate` does it in `.css`, `className`, `style` and selectors; a
  state class only when it sits next to a kole class).
- The package CSS is `@celke/kole-react/styles.css`. `estilos.css` remains
  as an alias in 1.x.
- Theme, density and language are stored in `kl-preferences` (it was
  `lp-preferencias`), with English values (`{ theme: 'dark', density:
  'compact', language }`); the collapsed sidebar, in `kl-sidebar-expanded`.
  Nobody loses their choice: 1.0 converts `lp-preferencias` (and deletes the
  old key) and reads `lp-sidebar-expandida` while the new one doesn't exist.
  The `<head>` script must be generated again with `initialThemeScript()`.
- `TextField`, `TextareaField` and `CheckboxField`: `onChange` receives the
  value (it was `aoMudar`) and the element's native `onChange` is no longer
  accepted. With react-hook-form, use `Controller` instead of `register`.
  `prefix`/`suffix` belong to the field (the native `prefix` attribute is
  gone). `CheckboxField` uses `appearance="box" | "switch"`.
- React's `key` is no longer used as a prop name: `Table` uses `getRowKey`,
  `SearchField` and `CardList` use `getKey`, and `AmountsProvider` uses
  `storageKey`.
- Period (`Period`): `{ type, from, until }` (it was `{ tipo, de, ate }`).
- Field types (`FieldType`, `FIELD_TYPES`, `validate`): `phone`,
  `licensePlate`, `chassis`, `time`, `date`, `dateTime` (they were `telefone`,
  `placa`, `chassi`, `hora`, `data`, `dataHora`). `MASKS.telefone` →
  `MASKS.phone`, `MASKS.placa` → `MASKS.licensePlate`.
- Severities (`SEVERITIES`, `severityColor`): `primary`, `success`,
  `warning`, `danger`, `info`, `neutral`. Breadcrumb separators: `bar`,
  `double`, `arrow`, `tilde`, `dot`. `ContextSwitcher` colors: `primary`,
  `success`… and `chart-1` to `chart-6`.
- Files and folders in `src/` in English (`components/Button/Button.tsx`).
  Only affects those importing the package's internal paths.
- Library texts (`messages`, type `Messages`): sections and keys in English
  (`tabela.rotulo` → `table.label`, `conversa.nova` → `chat.newChat`,
  `kanban.prioridadeBaixa` → `kanban.priorityLow`), and so are the
  placeholders (`{nome}` → `{name}`, `{valor}` → `{value}`). Whoever passes
  `messages` to `PreferencesProvider` or reads `useMessages()` needs the
  change; `kole-migrate` does it by each key's path (the same 0.7 key can
  change differently per section) and renames the placeholders in the texts
  the app passes.
- Hook results: `useHiddenAmounts()` returns `{ hidden, toggle, set }` (it was
  `{ ocultos, alternar, definir }`), `useFieldValidation()` returns
  `onInteract`/`onLeave` (they were `aoInteragir`/`aoSair`) and
  `useAsyncSearch()` returns `{ term, setTerm, results, loading }`.
  `periodLabel(p, { short })` (it was `curto`).
- Parameter and internal component names in English too: the editor's
  autocomplete shows `onChange?: (value: string) => void` and React DevTools
  shows `Button`, `TextField` (before: `valor`, `Botao`, `CampoTexto`).
- Header of `Form` pages and of `Tabs` with `page`: the same card as the
  listings' `PageHeader` (icon in a square, title, breadcrumb), instead of the
  bar fixed at the top. The title is now an `<h1>`. The header scrolls with the
  page, and the form's side menu sticks to the top.

What `kole-migrate` doesn't solve on its own (check by hand):

- A native `onChange` together with `aoMudar` on a `CampoTexto`/`CampoTextarea`:
  after the change, both become `onChange`. Keep only one.
- `dataset` accesses (`el.dataset.cor`) and classes built at runtime
  (`'lp-btn--' + cor`): the script warns, but the value depends on the app.
- Values kept in a loose variable, without a kole type: the 1.0 typecheck
  points them out.
- Placeholders (`{nome}`) in texts that don't go straight through `messages`
  (built elsewhere and passed along later).

New:

- `kole-migrate` in the package (`bin`), with a dry run, a JSON report and a
  list of what to check by hand. The second pass (`--types`, with 1.0
  installed) uses the typecheck errors to rename what the app builds on its own
  and only later hands to kole: untyped lists and objects, `.map`, reads of
  those keys and the app's own union types.
- Code comments and JSDoc in English. The documentation's props tables read
  the English JSDoc and offer pt-BR and Spanish (`demo/docs/props.pt-BR.json`
  and `props.es.json`, keyed by the English text; `props.en.json` is gone).
- Demo and documentation with English names: routes (`#/ui/botoes` →
  `#/ui/buttons`, `#/docs/componentes/botao` → `#/docs/components/button`),
  folders and files (`demo/pages`, `demo/docs/examples`), the demo dictionary
  keys and the scripts. Commands: `npm run docs:check` (was `docs:conferir`),
  `npm run visual:reference` (was `visual:referencia`) and
  `npm run test:migrate` (was `test:migrar`). The examples' texts stay in
  Portuguese.
- Demo: fixed empty columns in the examples' tables and the date grouping of
  the assistant's conversation list.

## 0.7.0

Changes that may affect those already using the library:

- The default language changed from `pt-BR` to `en`. With no saved choice and
  no `idiomaInicial`, the library's texts come out in English (labels, empty
  lists, validations, dates and numbers). **To keep Portuguese, pass
  `idiomaInicial="pt-BR"` to `ProvedorUi` (or `ProvedorPreferencias`)** and, if
  you use the `<head>` script, to `scriptTemaInicial({ idiomaInicial: 'pt-BR' })`.
  Whoever already picked a language in the selector keeps it.
- Utilities called without `idioma` (`formatarMoeda`, `formatarNumero`,
  `formatarPercentual`, `rotuloPeriodo`, `dataCurta`, `tempoRelativo`,
  `situacaoPrazo`, `validar`, `validarTelefone`, `validarSenha`,
  `saudacaoPorHora`, `listaPorExtenso`, `tituloDeEntidade` and `textosDe`) now
  use the app's active language: the provider's and, outside it, `en`. With
  `idiomaInicial="pt-BR"`, they stay in Portuguese. The currency doesn't
  change: `formatarMoeda` stays in reais (BRL) until the app passes `moeda`.
  Calls at module level (outside a component, before the provider mounts)
  come out in `en`: pass `idioma` or make the call inside the component.
- Components outside the provider come out in English, and a language added
  through `textos` falls back to English for whatever is missing (before,
  Portuguese).

New:

- `IDIOMA_INICIAL` (`'en'`) and `idiomaAtivo()` (the provider's language,
  which the utilities use as the default) exported.
- Demo: opens in English (`lang="en"`); the topbar selector switches to
  Portuguese or Spanish. Dates and amounts on the pages follow the language
  (`R$1,234.50` in English), with the currency in reais.
- Visual test: the demo screens come out in English, and the `en` project
  became `pt-BR`, with the library text screens in Portuguese.

## 0.6.0

New:

- Multi-language: the library's own texts (default labels, empty lists,
  `aria-label`s, validations, drag announcements, dates and numbers) in
  Brazilian Portuguese, English or Spanish. The default is still `pt-BR` and
  nothing changes unless the app acts: the browser language is not read.
- `ProvedorPreferencias` (and `ProvedorUi`): `idioma` and `definirIdioma` in
  the context; props `idiomaInicial`, `aoMudarIdioma` (on mount and on every
  change, to sync the app's i18n) and `textos` (replaces texts or adds a
  language). The choice is stored in `lp-preferencias`, along with theme and
  density, and updates `<html lang>`.
- `scriptTemaInicial({ idiomaInicial })` also sets `lang` before the first
  paint (only with a saved language or `idiomaInicial`).
- `Estrutura`: the `idiomas` prop turns on the language selector in the
  topbar, next to the theme (without the prop, nothing shows). Standalone
  `SeletorIdioma` (`icone` or `botao` appearance, for the login screen) and
  `Bandeira` (Brazil, USA and Spain in its own SVG).
- Exported dictionaries (`textosPtBR`, `textosEn`, `textosEs`, `Textos` type,
  organized by component), `useTextos`, `useIdioma`, `textosDe`,
  `interpolar`, `pluralizar` (`Intl.PluralRules`) and formatters cached per
  language (`formatoNumero`, `formatoData`, `formatoLista`, `diasDaSemana`,
  `mesesDoAno`).
- Utilities with an optional language (default `pt-BR`, old signature kept):
  `formatarNumero`, `formatarMoeda`, `formatarPercentual`, `rotuloPeriodo`,
  `dataCurta`, `tempoRelativo`, `situacaoPrazo`, `validar`, `validarTelefone`,
  `validarSenha`, `saudacaoPorHora`, `listaPorExtenso` and `tituloDeEntidade`.
  Brazilian rules (masks, CPF, CNPJ, CEP, phone, states, amounts in words)
  don't change; the currency still comes from `moeda`.
- Demo: language selector in the topbar and an Idioma page in the
  documentation (how to turn it on, what changes, syncing with react-i18next
  and with Laravel `users.locale`).
- Demo: menu, titles, legends and cards in pt-BR, English and Spanish. The
  demo's own dictionary in `demo/i18n` (pt-BR is the source; `en` and `es`
  partial, falling back to Portuguese), a `useT()` hook over the library's
  `useIdioma()` and `interpolar`/`pluralizar`, and a type test that flags a
  key used without pt-BR text. Switching the language translates the menu, the
  breadcrumb, the Ctrl K search, the page and documentation titles, the
  `FormSecao` legends and the `Card` titles, without reloading; Portuguese
  stays the same.
- Demo: running text in English and Spanish, page by page: example blocks,
  paragraphs, labels, messages and toasts of the demo screens, the public site
  and the error screens, and the documentation texts (summaries, notes,
  example descriptions and the props table header). The dictionary is split
  by area (`demo/i18n/<idioma>/menu`, `paginas/<grupo>`, `docs/<categoria>`),
  and paragraphs with emphasis use `rico()` (backticks and
  `<strong>`/`<em>`/`<code>` in the string itself). The example code stays in
  Portuguese.
- Demo: interface texts kept in lists and constants of the pages (options,
  table columns, color and position names, cards, FAQ, site plans and posts,
  tables in the Theme and Loading guides) also show in the chosen language:
  each constant became a function that receives `t`. The demo's relative
  dates, percentages, amounts and greetings pass the language to the library
  utilities (`tempoRelativo`, `formatarMoeda`, `formatarPercentual`,
  `rotuloPeriodo`…).
- Demo: the sample data also shows in the chosen language (products,
  categories, payment methods, tasks and boards, the calendar schedule,
  finance entries, assistant and chat replies, card and list texts). The
  translation comes from a table keyed by the pt-BR text itself
  (`demo/i18n/<idioma>/conteudo.ts`), with `useT()`'s `tc()` at display time:
  the data stays in pt-BR and keeps the same types. Names of people,
  companies, cities and states stay as they are.
- Demo: the CHANGELOG also in English and Spanish (`CHANGELOG.en.md` and
  `CHANGELOG.es.md`); the Changelog page shows the one for the chosen
  language.
- Documentation: the prop descriptions (JSDoc) in English and Spanish, in
  `demo/docs/props.en.json` and `props.es.json`, with the pt-BR JSDoc text as
  the key. `npm run docs:conferir` fails if a description is left untranslated
  or if there's a leftover translation for text that left the JSDoc
  (`npm run docs:props` removes the leftovers); without a translation, the
  description shows in pt-BR. The check no longer flags `props.gerado.json` as
  outdated just because of CRLF line endings.
- Visual test: an `en` project with the library's text screens (empty table,
  pagination, calendar and the open selector) and with the demo's translated
  frame (documentation, form and cards); in the old references, the selector
  is hidden.

- Finance: `Valor` (money with sign and color for income and expense, sizes,
  strikethrough, compact), `ProvedorValores` and `BotaoOcultarValores` (the
  "hide amounts" toggle, remembered in the browser with `chave`) and
  `useValoresOcultos`.
- `formatarMoeda` (typographic minus sign, `sinal`, `compacto`, `moeda`, no
  `−0,00`), `formatarPercentual`, `variacaoPercentual`, `dividirEmParcelas`
  (exact cents) and `somarMoeda` (sum in cents).
- `GraficoRosca`: each part's share, with the active slice in the middle of
  the ring, a legend with amount and percentage (hides slices), `maxFatias`
  ("Others"), `aoEscolher` on click or Enter, keyboard, "View data" and an
  animated entrance.
- `NavegadorPeriodo`: "‹ November 2026 ›" with shortcuts (this month, last
  month, quarter, year) and a free range; utilities `periodoDe`,
  `moverPeriodo`, `noPeriodo`, `rotuloPeriodo`, `mesesDoPeriodo` and
  `dataIso`.
- `SeletorContexto`: switches personal × business, branch or school; new
  `contexto` prop in `Estrutura`, on the left of the top bar and visible on
  mobile too.
- Icons `arrow-left-right`, `banknote`, `calendar-range`, `chart-pie`,
  `landmark`, `piggy-bank`, `receipt`, `repeat`, `target`, `trending-down` and
  `trending-up`.
- Demo: Solutions › Finance section, for personal and business finances (the
  top selector switches between the two): overview, entries (filters, bulk
  selection, installments and monthly repetition), accounts and cards (bill
  and limit), bills to pay and receive, budget by category, goals, projected
  cash flow and reports (income statement for the business, with CSV export).
  Documentation: Valor and money, Period navigator and Context selector pages;
  donut on the Charts page.

- `Kanban`: board with columns (color, count, card `limite`, menu to rename,
  collapse and delete, `acoesColuna`), cards that drag between columns, "Add
  card" in the column, "Add column", draggable columns (`aoSoltarColuna`),
  `filtro` with a "2 of 5" count, fixed `altura` with per-column scrolling and
  an empty screen.
- `CartaoKanban`: cover, labels, title, description, priority, due date,
  subtask progress, attachments, comments, assignees and the free `extra` slot
  (e.g.: amount and company in a sales pipeline); with `aoAbrir`, the whole
  card opens the detail.
- `ListaTarefas`: rows with mark as done, status, priority, due date, labels,
  subtasks and assignees; reorders by dragging (`aoReordenar`) and builds
  views with `filtro` without losing the order of hidden tasks.
- `SeloPrioridade`, `SeloPrazo` and `Etiqueta`, with `PRIORIDADES` and
  `SITUACOES_TAREFA` to build selects.
- `GrupoAvatares`: overlapping avatars with "+N" and every name for the screen
  reader.
- `tempoRelativo` ("há 5 min", "ontem", "em 3 dias"), `situacaoPrazo`
  (overdue, today, soon, on time), `diasEntre`, `dataCurta` and `paraData`
  (`AAAA-MM-DD` in the local time zone).
- `QuadroArrastavel`: `aoSoltar` (item, where it came from and where it went,
  once on drop), `podeSoltar` (target rule; on the keyboard, the arrows skip
  refused columns), `visivel` (hides items without moving them),
  `layout="faixa"` with `larguraColuna`, `cabecalhoColuna`, `rodapeColuna`,
  `fim`, `classeColuna`, draggable columns (`colunasArrastaveis` and
  `aoSoltarColuna`), `recolhida` columns, automatic scrolling near the edges
  and Esc also when dragging with the mouse.
- Icons `flag`, `list-checks`, `list-todo` and `square-kanban`.
- Demo: Applications section with the board list (favorites and all, search,
  create board), the board with filters and the card detail in a dialog
  (including a sales pipeline) and the Tasks screen (views, lists and labels in
  the sidebar, due date filters and a detail panel). Documentation: Kanban and
  Task list pages, new examples in Draggable board and Avatar.
- AI assistant: `ListaConversas` (history grouped by date, with search,
  rename, pin and delete), `InicioConversa` (greeting and suggestions, as cards
  or pills), `BlocoCodigo` (code with the language and the copy button) and
  `ChatFlutuante` (site support: fixed button in the corner and a panel with
  the chat; full screen on mobile).
- `CampoMensagem`: `anexos` as chips (with progress and error),
  `aoRemoverAnexo` and `aoAdicionarArquivos` (drag onto the field or paste).
  With attachments, it sends without text; while an attachment uploads, Send
  waits.
- `Mensagem`: styles for the Markdown rendered by the app (headings, lists,
  tables that scroll inside the bubble, quotes and inline code).
- Icons: `thumbs-up`, `thumbs-down`, `square-pen`, `globe`, `wrench`,
  `sparkles`, `bot`, `message-circle`, `panel-left`, `file-search` and `pin`.
- Demo: Assistant template page (Advanced UI) and the support chat on the
  site template pages.
- `Calendario`: month, week, day and list views; events colored by the tokens,
  "+N more" per day, a time grid with events side by side when they overlap
  and a "now" line; `aoMudarPeriodo`, `aoClicarDia`, `aoClicarEvento` and
  `aoClicarHorario`; week starting on Sunday or Monday and keyboard navigation
  in every view (in week and day, a 30-minute cursor). Demo: Calendar page.
- `Calendario.aoAlterarEvento`: drag the event to another day or time (in
  15-minute steps) and stretch the duration from the bottom edge of the block;
  on touch, hold before dragging; on the keyboard, Alt+arrows and
  Alt+Shift+↑↓. New fields in `EventoCalendario`: `fixo`, `repete` and
  `serie`. The `data` prop takes the calendar to a day.
- `MiniCalendario`: small month for the side column, with the chosen day,
  marked days and a highlighted range (the visible week).
- `Calendario.aoSelecionarHorario`: in week and day, dragging over empty slots
  picks a range (in 15-minute steps); click and Enter pick the half hour, and
  Shift+↑↓ on the cursor extend the range. `Calendario.rascunho`: a dashed
  provisional event (e.g.: while the new event form is open). Demo and
  documentation: create and edit an event in a dialog, with the "Repeats"
  field.
- `repetirEvento(base, regra, periodo)`: occurrences of a daily, weekly,
  monthly or yearly series in the period, with `intervalo`, `ate`, `vezes` and
  `excecoes`.
- Demo: Documentation section with Installation, Theme and tokens, Tailwind,
  Loading (which loading to use in each situation), Changelog and 60 component
  pages in six categories (live examples, code and a props table generated
  from the types by `npm run docs:props`).
- Demo: the sidebar footer shows the package version (read from
  `package.json`), instead of the fixed `v0.1.0`.
- CI: actions updated to Node 24 versions (`checkout@v6`,
  `upload-artifact@v6`, `setup-node@v6`); publishing now uses Node 26 (LTS).

Fixes:

- `GraficoCombinado`: the right axis only shows when some series is on it
  (before, a line with `eixo: 'esquerdo'` left an empty right axis from 0 to 1
  and "(left axis)" in every legend).
- `CabecalhoPagina`: without room, the actions drop to the line below instead
  of squeezing the title (the title keeps at least 12rem).
- `QuadroArrastavel`: `aoMudar` is now called once, on drop (before, on every
  position change during the drag); the movement preview stays in the board
  itself.
- `Dialogo` (and `Form` in a modal): on close, focus goes back to the opener
  also when a field in the dialog has `autoFocus`; before, it got lost on the
  page.
- Static demo (`npm run build:demo`): the CSS came out without the color
  tokens, without `base.css` and without the theme selectors, because the
  package's `sideEffects` made the bundler skip the CSS imports of
  `src/index.ts`. The demo imports both files directly, and the build fails if
  the CSS comes out without the tokens.

## 0.5.0

New:

- Public site components: `EstruturaSite` (announcement bar, sticky header
  with brand, horizontal menu, theme button and actions; on mobile, menu in a
  panel), `RodapeSite` (columns, newsletter and social links), `SecaoSite`,
  `DestaqueSite` (dark or light opening band, with a highlighted title),
  `CabecalhoSecao`, `CampoPesquisa`, `CardConteudo` (vertical, featured,
  horizontal, compact and row), `CardRecurso`, `CardDepoimento`, `CardPlano`,
  `FaixaNumeros`, `FaixaChamada`, `ListaNumerada`, `FiltroPilulas`,
  `ConteudoArtigo`, `SumarioPagina` and `Newsletter`. Real links, which inside
  `EstruturaSite` navigate through the app's `aoNavegar`/`renderLink` and open
  in a new tab with Ctrl+click.
- Site tokens: `--site-largura`, `--r-site`, `--r-site-2`, `--sombra-site`,
  `--fs-site-hero`, `--fs-site-titulo`, `--fs-site-secao` and
  `--site-escuro-*`.
- `tailwind.css`: site utilities (`max-w-site`, `rounded-site`,
  `shadow-site`, `text-site-hero`, `text-site-escuro-t3`…).
- Demo: Site menu with the template pages of a generic website (Home with a
  dark and a light band, About, Services and plans, Blog, Post without and with
  a side column, Contact, Terms of use, Privacy Policy and Cookie Policy).

## 0.4.1

Fixes:

- `CampoSelect`, `CampoSelectMultiplo` and the fields built on them
  (`CampoUf`, `CampoUfMultiplo`, `CampoTipoPessoa`…): pointer cursor over the
  whole field, including with `comBusca`, which showed the text cursor. With
  search, the text cursor only shows with the list open, to type the filter.
  Clicking the field's inner border also opens and closes the list.
  `CampoBusca` keeps the text cursor.

## 0.4.0

New:

- Charts in their own SVG, with no new dependency: `GraficoLinha` (area,
  shaded bands on the X axis, reference lines, dashed series), `GraficoBarras`
  (grouped, diverging, horizontal for rankings, values on the bars),
  `GraficoCombinado` (bars and lines with two Y axes, with each series' axis in
  the legend), `GraficoDispersao` (regression line with `r`, `r²` and `n`,
  highlighted points, `nota`) and `MapaCalor` (grid with a sequential scale,
  hatched cell for missing data, vertical scrolling with the columns pinned to
  the top). Common to all: container width, a legend that hides series, a
  details box on mouse, touch and keyboard arrows, "View data" in a `Tabela`,
  `carregando` and `textoVazio`. `null` means no data, never zero.
- `animacao` on every chart and on `Indicador` (sparkline), default `false`:
  CSS-only animated entrance (lines draw themselves, bars grow from zero,
  points and cells pop in), only once, when the chart appears. Turned off with
  `prefers-reduced-motion`.
- `regressaoLinear(pontos)`: `{ inclinacao, intercepto, r, r2, n }` or `null`
  with fewer than 3 points or zero variance.
- `Indicador.tendencia`: sparkline below the value, in the `cor` color.
  Without the prop, the indicator stays as before. The drawing is also
  exported as `Minigrafico`.
- Tokens `--graf-1` to `--graf-6`, `--graf-pos`, `--graf-neg`, `--graf-seq-1`
  to `--graf-seq-5`, `--graf-grade`, `--graf-eixo`, `--graf-texto` and
  `--graf-faixa`, in the light and dark themes.
- Demo: Charts page (Advanced UI) with each component and variation, and an
  Animation block with the button to replay the entrance.

## 0.3.0

New:

- `ItemNav.recarregar` and `Marca.recarregar`: the marked page opens with a
  full reload. The link becomes a plain `<a>`, without going through
  `renderLink` or `aoNavegar`, in the menu, in the menu search
  (`ItemBusca.recarregar`) and in the breadcrumb. Useful for apps with pages
  outside React, like Laravel with Inertia and Blade (see "Páginas fora do
  React no mesmo app" in the README). Without the field, nothing changes.

## 0.2.0

Changes that may alter the look for those already using the library:

- The CSS (`estilos.css` and `tokens.css`) is now in the `@layer kole` layer.
  Unlayered CSS always beats layered CSS, so **any app rule now beats kole**,
  even with lower specificity and in any import order. Check global element
  rules in the app (`a { color }`, `h1 { font-size }`, `button {…}`,
  `:focus-visible {…}`): before they lost to the `lp-*` classes, now they also
  apply to the components. Inter's `@font-face` rules stay outside the layer.
- The `--font-mono` token became `--lp-font-mono`: the old name is the same as
  Tailwind's and one overrode the other. If the app uses `var(--font-mono)`
  expecting kole's font, change it to `var(--lp-font-mono)`.
- The `Tema` type gained `'sistema'`. App code with an exhaustive `switch` or
  `Record<Tema, …>` needs to handle the new value.
- With no saved choice and no `temaInicial`, the default theme is now
  `sistema`. Before, the operating system theme was read on the first visit
  and saved as light/dark, and the app stopped following it if the system
  changed later. Those who already have a saved choice (including the one
  saved on its own by the previous version) keep it; for the old behavior,
  pass `temaInicial="claro"`.

New:

- `sistema` theme (`<html data-theme="system">`): follows the operating
  system mode, even if it changes while the page is open. It also works with
  just `tokens.css`, without React. In `ProvedorUi`: `temaInicial="sistema"`
  or `definirTema('sistema')`; `escuro` tells what is on screen, and
  `alternarTema()` leaves `sistema` for the opposite of the current one.
- `scriptTemaInicial()`: a script for the `<head>` that applies theme and
  density before the first paint (no white flash for dark theme users). The
  README has the ready-made version for `index.html`.
- `@celke/kole-react/tailwind.css` (optional): Tailwind's `dark:` follows
  kole's theme, and the tokens become utilities (`bg-surface`, `text-ink`,
  `border-border`, `rounded-card`…).
- With Tailwind 4, declare the layer order before anything else (see "Com
  Tailwind 4" in the README): utilities (`mt-4`) now apply to kole components,
  and the preflight doesn't undo their style.

Development:

- The demo uses the same cascade as the package (`kole` layer and `sistema`
  theme in dev).
- Visual test of the demo with Playwright (`npm run visual:referencia` /
  `npm run visual`), with the pages read from the demo menu (`demo/nav.ts`).
- Visual test CI on every PR and on `main`, against the Linux reference kept
  in git (`.github/workflows/visual.yml`).

## 0.1.0

- First published version.
