// Transformations of the library's CSS, used by the vite.config.ts plugin
// (in dev, in the demo and in the build, so all three see the same CSS).

export const LAYER = 'kole';

/**
 * Puts the CSS in the `@layer kole` layer. Unlayered CSS always beats layered
 * CSS: the app's CSS customizes kole without fighting over specificity or import
 * order, and with Tailwind 4 the app declares the order
 * `@layer theme, base, kole, components, utilities;` (utilities beat the
 * components, which beat the preflight).
 */
export function inLayer(css) {
  return `@layer ${LAYER} {\n${css.trimEnd()}\n}\n`;
}

const DARK_PICKER = '[data-theme="dark"], .theme-dark {';

/**
 * `system` theme (`<html data-theme="system">`): follows the operating
 * system's mode. Copies the declarations of tokens.css's dark block into a
 * `@media (prefers-color-scheme: dark)` — the dark tokens are written only
 * once in the source.
 */
export function withSystemTheme(css) {
  const start = css.indexOf(DARK_PICKER);
  if (start < 0) throw new Error(`kole-css: bloco do tema escuro (${DARK_PICKER}) não encontrado no tokens.css`);
  const opens = start + DARK_PICKER.length;
  const closeGroup = css.indexOf('}', opens);
  // declarations have no braces; if one shows up, the block changed shape
  if (closeGroup < 0 || css.slice(opens, closeGroup).includes('{')) throw new Error('kole-css: bloco do tema escuro com formato inesperado');
  const declarations = css.slice(opens, closeGroup).trim();
  return `${css.trimEnd()}\n\n/* tema "sistema": gerado do bloco escuro acima (scripts/kole-css.mjs) */\n@media screen and (prefers-color-scheme: dark) {\n  [data-theme="system"] {\n    ${declarations}\n  }\n}\n`;
}
