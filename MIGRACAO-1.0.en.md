# Migrating from 0.7 to 1.0

[Português](MIGRACAO-1.0.md) · [Español](MIGRACAO-1.0.es.md)

1.0 moves the `@celke/kole-react` API to English: components, props, prop
values, CSS classes, tokens, text keys and the key saved in the browser. The
behavior is the same; the full list is in the
[CHANGELOG](CHANGELOG.en.md#100).

The change is made by `kole-migrate`, which ships with the package. It reads the
app's code with the 0.7 types to know what comes from kole: the `rotulo` of a
`<Botao>` becomes `label`, but a `rotulo` field in the app's own data stays as
it is.

Expected time: a few minutes for the script, and from minutes to an hour for
what it lists to check by hand, depending on the app's size.

## Before you start

- The app must be on **0.7** (`npm install @celke/kole-react@0.7`), working,
  with typecheck and build passing. Coming from an older version, upgrade to
  0.7 first and follow its CHANGELOG.
- A branch just for the migration, with no pending changes: the script rewrites
  files in place, and `git diff` is the review.
- Node 18 or newer.
- The script uses the app's own TypeScript. In a JavaScript-only app, add
  TypeScript to `npx`: `npx -p @celke/kole-react@1 -p typescript kole-migrate`.

## Step by step

In the app's root folder (where its `package.json` is):

```sh
# 1. dry run: lists every change, file by file, writing nothing
npx -p @celke/kole-react@1 kole-migrate

# 2. apply (with a JSON report, handy in a large app)
npx -p @celke/kole-react@1 kole-migrate --write --report kole-migrate.json

# 3. only now switch the installed version
npm install @celke/kole-react@1

# 4. TypeScript points out what the script couldn't see
npx tsc --noEmit
npm run build
```

1. **Dry run.** Read the summary at the end (`N change(s) in M file(s)`) and
   the **To check by hand** list. If it says `could not resolve
   @celke/kole-react`, 0.7 isn't installed in the app: install it and run again
   (without it the script only changes classes, tokens and imports).
2. **Apply.** Run with `--write`. Review the `git diff` as you would a PR.
3. **Check by hand** the listed items (see the table below).
4. **Install 1.0** only after step 2: the script needs the 0.7 types.
5. **Typecheck and build.** Each error here is a change the script didn't
   reach (for example, a value kept in a loose variable). The new name is in
   the table `node_modules/@celke/kole-react/dist/migrate/migracao-1.0.json`.
6. **Open the screens.** Look mainly at:
   - `Form` pages and `Tabs` with `page`: the header became the same card as
     the listings' `PageHeader`;
   - the theme, density and language chosen before are kept (1.0 converts the
     old `lp-preferencias` key to `kl-preferences`);
   - the app's own CSS that targets kole classes or tokens.

`kole-migrate` options:

| Option | What it does |
| --- | --- |
| `[folders…]` | Where to look (default: the current folder). In a monorepo, pass the app's folder. |
| `--write` | Writes the changes. Without it, it's a dry run. |
| `--report file.json` | Saves the changes (`files`: line, kind, from → to) and the items to check (`toCheck`) as JSON. |
| `--table file.json` | Uses another name table. |
| `--quiet` | Shows only the summary. |

The script goes through `.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`, `.cjs`, `.css`,
`.scss`, `.sass`, `.less`, `.html` and `.blade.php`, and skips `node_modules`,
`dist`, `build`, `vendor`, `coverage`, `.next`, `.nuxt`, `storage` and folders
starting with a dot.

## What to check by hand

| Script message | What to do |
| --- | --- |
| `class built at runtime` | A class built at runtime (`'lp-btn--' + cor`). The script renamed the base; check that the values completing the class changed too (`'kl-btn--' + color`, with `primary`, `secondary`…). |
| `class with the lp- prefix not found in the table` | An `lp-` class that doesn't exist in kole 1.0: it's the app's own (rename it if you like) or it was removed. |
| `dataset key of a kole attribute` | `el.dataset.cor` on a kole element becomes `el.dataset.color`. If the element is the app's, leave it. |
| `inline theme script` | The `<head>` script that prevents the theme flash: generate it again with 1.0's `initialThemeScript()` (see the README, "Tema sem piscar ao abrir"). |
| `saved preferences key` | App code that reads `lp-preferencias` straight from `localStorage`: read `kl-preferences` instead, with English values (`{ theme: 'dark', density: 'compact', language }`). |
| `string with escapes` | Text with escapes the script doesn't rewrite safely: change it by hand. |
| `Blade component not in the table` | Laravel apps only: the component comes from `kole-laravel`, which migrates in its own release. |

Cases the script doesn't flag, but the typecheck or usage reveals:

- **Native `onChange` together with `aoMudar`** on a `CampoTexto` or
  `CampoTextarea`: after the change both become `onChange`. Keep only one; in
  1.0 `onChange` receives the value.
- **react-hook-form with `register`** on `TextField`, `TextareaField` or
  `CheckboxField`: use `Controller`, since the native `onChange` is no longer
  accepted.
- **`key` as a prop**: `Table` uses `getRowKey`, `SearchField` and `CardList`
  use `getKey`, `AmountsProvider` uses `storageKey`.
- **Library texts (`messages`)** built outside the object passed to the
  provider and handed over later: the keys and placeholders (`{nome}` →
  `{name}`) changed.
- **Values kept in variables without a kole type** (`const tom = 'secundario'`
  later used in `severity={tom}`): the 1.0 typecheck points them out.

## With an AI assistant

After step 2, if items or typecheck errors remain, paste this request into an
assistant that has access to the app's code:

```text
I'm migrating this app from @celke/kole-react 0.7 to 1.0 (English API).
kole-migrate has already run with --write; the report is in kole-migrate.json
(items to check in the toCheck field) and the name table is in
node_modules/@celke/kole-react/dist/migrate/migracao-1.0.json.

For each item in the report and each `npx tsc --noEmit` error:
1. Find the old name in the table (exports, campos, literais, classes, tokens,
   mensagens, placeholders, estados) and use the new name.
2. Only change what belongs to kole: props, prop values, kole `lp-` classes and
   tokens, and `messages` keys. Don't rename the app's data, variables or texts.
3. On TextField/TextareaField/CheckboxField with react-hook-form `register`,
   switch to `Controller`.
4. Don't change behavior or displayed texts.
At the end, run `npx tsc --noEmit` and the build, and list what's left for me
to decide.
```

## If something goes wrong

The script touches nothing outside the app's files and only writes with
`--write`: `git checkout .` undoes everything. Problems with the table or the
script can be reported in the repository's issues, with the code excerpt and
the report line.
