// Post-build of the types (runs after `tsc -p tsconfig.build.json`):
// - removes `import './X.css'` from the .d.ts — each component's CSS becomes a single
//   `dist/styles.css`, so these files don't exist in the package;
// - adds `.js` to relative imports, required by consumers using
//   `moduleResolution: node16/nodenext` num pacote `"type": "module"`.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const DIST = resolve(import.meta.dirname, '../dist');

function arquivosDts(dir) {
  return readdirSync(dir).flatMap((nome) => {
    const caminho = join(dir, nome);
    if (statSync(caminho).isDirectory()) return arquivosDts(caminho);
    return caminho.endsWith('.d.ts') ? [caminho] : [];
  });
}

function comExtensao(arquivo, especificador) {
  if (/\.(js|mjs|cjs|json)$/.test(especificador)) return especificador;
  const base = resolve(dirname(arquivo), especificador);
  if (existsSync(`${base}.d.ts`)) return `${especificador}.js`;
  if (existsSync(join(base, 'index.d.ts'))) return `${especificador}/index.js`;
  throw new Error(`ajustar-tipos: não achei a declaração de '${especificador}' (em ${arquivo})`);
}

let total = 0;
for (const arquivo of arquivosDts(DIST)) {
  const original = readFileSync(arquivo, 'utf8');
  const ajustado = original
    .replace(/^import\s+['"][^'"]+\.css['"];?\r?\n/gm, '')
    .replace(/(\bfrom\s+|\bimport\s*\(\s*)(['"])(\.\.?\/[^'"]+)\2/g, (_, antes, aspas, esp) => `${antes}${aspas}${comExtensao(arquivo, esp)}${aspas}`);
  if (ajustado !== original) {
    writeFileSync(arquivo, ajustado);
    total++;
  }
}
// empty type so `import '@celke/kole-react/styles.css'` (and tokens.css) passes in TS without
// `vite/client` — Next.js, tsc puro (TS 6 liga `noUncheckedSideEffectImports`)
writeFileSync(join(DIST, 'css.d.ts'), 'export {};\n');

console.log(`ajustar-tipos: ${total} arquivo(s) .d.ts ajustado(s)`);
