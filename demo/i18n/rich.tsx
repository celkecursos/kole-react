import { createElement, type ReactNode } from 'react';

// Markup accepted in a dictionary text (no attributes, no nesting):
// `code` (the documentation's <C>), <code>, <strong>, <b>, <em>, <i>, <small>,
// <kbd>, <u>, <s>, <mark>, <sub>, <sup> and <br/>.
const MARKUP = /`([^`]*)`|<(code|strong|b|em|i|small|kbd|u|s|mark|sub|sup)>([\s\S]*?)<\/\2>|<br\s*\/?>/g;

/**
 * Dictionary text with inline markup → React nodes. Without markup, returns the
 * string itself. `'Use o \`UiProvider\` uma <strong>única</strong> vez'` →
 * Use o <code class="doc-c">UiProvider</code> uma <strong>única</strong> vez.
 */
export function rich(text: string): ReactNode {
  if (!/[`<]/.test(text)) return text;
  const nos: ReactNode[] = [];
  let end = 0;
  for (const m of text.matchAll(MARKUP)) {
    if (m.index > end) nos.push(text.slice(end, m.index));
    const k = nos.length;
    if (m[1] !== undefined) nos.push(createElement('code', { key: k, className: 'doc-c' }, m[1]));
    else if (m[2]) nos.push(createElement(m[2], { key: k }, m[3]));
    else nos.push(createElement('br', { key: k }));
    end = m.index + m[0].length;
  }
  if (end < text.length) nos.push(text.slice(end));
  return nos;
}
