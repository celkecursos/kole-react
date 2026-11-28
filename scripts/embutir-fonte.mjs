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
const ORIGEM = dirname(require.resolve('@fontsource-variable/inter/index.css'));

const fonteCss = readFileSync(join(ORIGEM, 'index.css'), 'utf8');
const arquivos = [...fonteCss.matchAll(/url\(\.\/files\/([^)]+\.woff2)\)/g)].map((m) => m[1]);
if (!arquivos.length) throw new Error('embutir-fonte: nenhum .woff2 encontrado no CSS do @fontsource');

mkdirSync(join(DIST, 'fonts'), { recursive: true });
for (const arquivo of arquivos) copyFileSync(join(ORIGEM, 'files', arquivo), join(DIST, 'fonts', arquivo));
// the SIL OFL requires the license alongside the redistributed font
copyFileSync(join(ORIGEM, 'LICENSE'), join(DIST, 'fonts', 'LICENSE'));

const estilos = join(DIST, 'styles.css');
const faces = fonteCss.replace(/url\(\.\/files\//g, 'url(./fonts/');
writeFileSync(estilos, `/* Inter variável (@fontsource-variable/inter, SIL OFL 1.1) */\n${faces}\n${readFileSync(estilos, 'utf8')}`);

console.log(`embutir-fonte: ${arquivos.length} arquivo(s) .woff2 em dist/fonts/`);
