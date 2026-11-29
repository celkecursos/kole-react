// Post-build of the types (runs after `tsc -p tsconfig.build.json`):
// - removes `import './X.css'` from the .d.ts — each component's CSS becomes a single
//   `dist/styles.css`, so these files don't exist in the package;
// - adds `.js` to relative imports, required by consumers using
//   `moduleResolution: node16/nodenext` num pacote `"type": "module"`.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const DIST = resolve(import.meta.dirname, '../dist');

function arquivosDts(dir) {
  return readdirSync(dir).flatMap((name) => {
    const pathData = join(dir, name);
    if (statSync(pathData).isDirectory()) return arquivosDts(pathData);
    return pathData.endsWith('.d.ts') ? [pathData] : [];
  });
}

function withExtension(file, specifier) {
  if (/\.(js|mjs|cjs|json)$/.test(specifier)) return specifier;
  const base = resolve(dirname(file), specifier);
  if (existsSync(`${base}.d.ts`)) return `${specifier}.js`;
  if (existsSync(join(base, 'index.d.ts'))) return `${specifier}/index.js`;
  throw new Error(`fix-types: não achei a declaração de '${specifier}' (em ${file})`);
}

let total = 0;
for (const file of arquivosDts(DIST)) {
  const original = readFileSync(file, 'utf8');
  const adjusted = original
    .replace(/^import\s+['"][^'"]+\.css['"];?\r?\n/gm, '')
    .replace(/(\bfrom\s+|\bimport\s*\(\s*)(['"])(\.\.?\/[^'"]+)\2/g, (_, before, quotes, esp) => `${before}${quotes}${withExtension(file, esp)}${quotes}`);
  if (adjusted !== original) {
    writeFileSync(file, adjusted);
    total++;
  }
}
// empty type so `import '@celke/kole-react/styles.css'` (and tokens.css) passes in TS without
// `vite/client` — Next.js, tsc puro (TS 6 liga `noUncheckedSideEffectImports`)
writeFileSync(join(DIST, 'css.d.ts'), 'export {};\n');

console.log(`fix-types: ${total} arquivo(s) .d.ts ajustado(s)`);
