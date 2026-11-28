// Transformations of the library's CSS, used by the vite.config.ts plugin
// (in dev, in the demo and in the build, so all three see the same CSS).

export const CAMADA = 'kole';

/**
 * Puts the CSS in the `@layer kole` layer. Unlayered CSS always beats layered
 * CSS: the app's CSS customizes kole without fighting over specificity or import
 * order, and with Tailwind 4 the app declares the order
 * `@layer theme, base, kole, components, utilities;` (utilities beat the
 * components, which beat the preflight).
 */
export function naCamada(css) {
  return `@layer ${CAMADA} {\n${css.trimEnd()}\n}\n`;
}

const SELETOR_ESCURO = '[data-theme="dark"], .theme-dark {';

/**
 * `system` theme (`<html data-theme="system">`): follows the operating
 * system's mode. Copies the declarations of tokens.css's dark block into a
 * `@media (prefers-color-scheme: dark)` — the dark tokens are written only
 * once in the source.
 */
export function comTemaSistema(css) {
  const inicio = css.indexOf(SELETOR_ESCURO);
  if (inicio < 0) throw new Error(`css-kole: bloco do tema escuro (${SELETOR_ESCURO}) não encontrado no tokens.css`);
  const abre = inicio + SELETOR_ESCURO.length;
  const fecha = css.indexOf('}', abre);
  // declarations have no braces; if one shows up, the block changed shape
  if (fecha < 0 || css.slice(abre, fecha).includes('{')) throw new Error('css-kole: bloco do tema escuro com formato inesperado');
  const declaracoes = css.slice(abre, fecha).trim();
  return `${css.trimEnd()}\n\n/* tema "sistema": gerado do bloco escuro acima (scripts/css-kole.mjs) */\n@media screen and (prefers-color-scheme: dark) {\n  [data-theme="system"] {\n    ${declaracoes}\n  }\n}\n`;
}
