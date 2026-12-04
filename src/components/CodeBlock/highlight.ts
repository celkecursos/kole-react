import { useSyncExternalStore } from 'react';

/** Gets a `<code>` and splits it in `span.token.*` (e.g. `(code) => Prism.highlightElement(code)`). */
export type CodeHighlighter = (code: HTMLElement) => void;

let registered: CodeHighlighter | null = null;
let version = 0;
const listeners = new Set<() => void>();

/**
 * Registers the app's syntax highlighter: CodeBlock and the code of ArticleContent call it for
 * each `<code>`. kole has no highlighter of its own (no dependency): it only colors the
 * `.token.*` classes with the `--code-*` tokens. Without one, `window.Prism.highlightElement` is
 * used when Prism is on the page. Registered later (Prism loaded on demand), it colors the blocks
 * already on screen. `null` removes it. Same API as kole-laravel's `Kole.setCodeHighlighter`.
 *
 *   setCodeHighlighter((code) => Prism.highlightElement(code));
 */
export function setCodeHighlighter(fn: CodeHighlighter | null): void {
  registered = typeof fn === 'function' ? fn : null;
  version++;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Changes when a highlighter is registered: the blocks color themselves again. */
export function useCodeHighlighterVersion(): number {
  return useSyncExternalStore(subscribe, () => version, () => 0);
}

function current(): CodeHighlighter | null {
  if (registered) return registered;
  const prism = (globalThis as { Prism?: { highlightElement?: (el: Element) => void } }).Prism;
  return typeof prism?.highlightElement === 'function' ? (code) => prism.highlightElement!(code) : null;
}

/** Colors one `<code>` once (data-kl-code-highlighted); a highlighter error leaves it without colors. */
export function highlightCode(code: HTMLElement | null | undefined): void {
  if (!code || code.hasAttribute('data-kl-code-highlighted')) return;
  const highlight = current();
  if (!highlight) return;
  try {
    highlight(code);
    code.setAttribute('data-kl-code-highlighted', '');
  } catch {
    // the page goes on; the block stays without colors
  }
}

const HIDDEN_LANGUAGES = ['none', 'plain', 'plaintext', 'text', 'txt'];
const LANGUAGE_NAMES: Record<string, string> = { markup: 'html' };

/** "language-php" / "lang-php" of the first element that has it; '' without one. */
export function languageOf(...classNames: (string | null | undefined)[]): string {
  for (const name of classNames) {
    const match = (name ?? '').match(/(?:^|\s)lang(?:uage)?-([\w+#.-]+)/);
    if (match) return match[1]!.toLowerCase();
  }
  return '';
}

/** The name at the top of the block: `markup` → html; none/plain/text → nothing. */
export function languageLabel(language: string): string {
  return HIDDEN_LANGUAGES.includes(language) ? '' : LANGUAGE_NAMES[language] ?? language;
}
