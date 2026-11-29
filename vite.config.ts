import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { LAYER, withSystemTheme, inLayer } from './scripts/kole-css.mjs';

const SRC = resolve(import.meta.dirname, 'src').replace(/\\/g, '/') + '/';
const TOKENS = resolve(import.meta.dirname, 'src/styles/tokens.css');

/**
 * CSS from `src/` in the `@layer kole` layer and with the "system" theme in tokens.css.
 * Applies in dev, in the demo and in the build: the demo sees the same cascade as the app that
 * installs the package (demo.css stays outside the layer, like an app's CSS).
 */
function cssKole(): Plugin {
  return {
    name: 'kole-css',
    enforce: 'pre',
    transform(code, id) {
      const path = id.split('?')[0].replace(/\\/g, '/');
      if (!path.startsWith(SRC) || !path.endsWith('.css')) return null;
      const css = path.endsWith('/styles/tokens.css') ? withSystemTheme(code) : code;
      return { code: inLayer(css), map: null };
    },
  };
}

// `vite`            → demo server (index.html → demo/main.tsx)
// `vite build`      → library in dist/ (index.js + styles.css + tokens.css + tailwind.css)
// `vite build --mode demo` → static demo in dist-demo/
export default defineConfig(({ mode }) => {
  if (mode === 'demo') {
    return {
      plugins: [
        react(),
        cssKole(),
        {
          name: 'check-demo-tokens',
          // the static demo once shipped without the color tokens (the CSS used var(--brand) undefined)
          generateBundle(_, bundle) {
            const css = Object.values(bundle)
              .filter((a) => a.type === 'asset' && a.fileName.endsWith('.css'))
              .map((a) => (a.type === 'asset' ? String(a.source) : ''))
              .join('');
            if (!css.includes('--brand:')) this.error('demo build: the CSS came out without the tokens (--brand:)');
          },
        },
      ],
      base: './',
      build: { outDir: 'dist-demo' },
    };
  }
  return {
    plugins: [
      react(),
      cssKole(),
      {
        name: 'copy-standalone-css',
        closeBundle() {
          const dist = (name: string) => resolve(import.meta.dirname, 'dist', name);
          if (!readFileSync(dist('styles.css'), 'utf8').includes(`@layer ${LAYER}`)) {
            throw new Error(`build: dist/styles.css came out without @layer ${LAYER}`);
          }
          writeFileSync(dist('tokens.css'), inLayer(withSystemTheme(readFileSync(TOKENS, 'utf8'))));
          // Tailwind directives: the app's Tailwind processes them, so they go without a layer
          copyFileSync(resolve(import.meta.dirname, 'src/tailwind.css'), dist('tailwind.css'));
        },
      },
    ],
    build: {
      lib: {
        entry: resolve(import.meta.dirname, 'src/index.ts'),
        formats: ['es'],
        fileName: () => 'index.js',
        cssFileName: 'styles',
      },
      rollupOptions: {
        // dependencies and peers stay out of the bundle, including subpaths (react/jsx-runtime, react-dom/client…)
        external: [/^react(\/|$)/, /^react-dom(\/|$)/, /^lucide-react(\/|$)/],
        // components use hooks: in Next.js (App Router) the package must be a client component
        output: { banner: "'use client';" },
      },
      sourcemap: true,
      // public/ (favicon) is demo-only; it doesn't go into the library package
      copyPublicDir: false,
    },
  };
});
