// Font post-build: puts the variable Inter (from @fontsource) inside the package,
// so whoever installs the library doesn't need to install or import the font.
// - copies the .woff2 files to dist/fonts/;
// - puts the @font-face rules at the top of dist/styles.css pointing to them.
// It stays outside Vite because, in library mode, Vite inlines every font as base64
// (the CSS tripled and the browser downloaded every alphabet, even unused).
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';

const DIST = resolve(import.meta.dirname, '../dist');
const require = createRequire(import.meta.url);
const ORIGIN = dirname(require.resolve('@fontsource-variable/inter/index.css'));

const cssSource = readFileSync(join(ORIGIN, 'index.css'), 'utf8');
const files = [...cssSource.matchAll(/url\(\.\/files\/([^)]+\.woff2)\)/g)].map((m) => m[1]);
if (!files.length) throw new Error('embed-font: nenhum .woff2 encontrado no CSS do @fontsource');

mkdirSync(join(DIST, 'fonts'), { recursive: true });
for (const file of files) copyFileSync(join(ORIGIN, 'files', file), join(DIST, 'fonts', file));
// the SIL OFL requires the license alongside the redistributed font
copyFileSync(join(ORIGIN, 'LICENSE'), join(DIST, 'fonts', 'LICENSE'));

const styles = join(DIST, 'styles.css');
const faces = cssSource.replace(/url\(\.\/files\//g, 'url(./fonts/');
writeFileSync(styles, `/* Inter variável (@fontsource-variable/inter, SIL OFL 1.1) */\n${faces}\n${readFileSync(styles, 'utf8')}`);

console.log(`embed-font: ${files.length} arquivo(s) .woff2 em dist/fonts/`);
