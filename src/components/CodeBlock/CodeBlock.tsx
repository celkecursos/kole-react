import { useEffect, useRef } from 'react';
import { cx } from '../../utils/cx';
import { useCodeCopy } from './CodeCopy';
import { highlightCode, useCodeHighlighterVersion } from './highlight';
import './CodeBlock.css';

export interface CodeBlockProps {
  code: string;
  /**
   * Name at the top (e.g. `sql`, `tsx`). Also goes into `data-language` and the `language-*` class, for
   * highlighting by the app.
   */
  language?: string;
  /** Copy button. Default: `true`. */
  copyable?: boolean;
  /** Wraps long lines instead of scrolling sideways. */
  wrapLines?: boolean;
  className?: string;
}

/**
 * Code block with the language and a copy button. No highlighter of its own: it calls the app's
 * (`setCodeHighlighter`, or `window.Prism` if it's on the page), and the `.token.*` classes get the
 * `--code-*` colors of the theme. Works as the `code`/`pre` component of a Markdown renderer.
 */
export function CodeBlock({ code: codeText, language, copyable = true, wrapLines, className }: CodeBlockProps) {
  const codeRef = useRef<HTMLElement>(null);
  const highlighter = useCodeHighlighterVersion();
  const { button, announcement } = useCodeCopy(() => codeText);

  useEffect(() => {
    highlightCode(codeRef.current);
  }, [codeText, language, highlighter]);

  return (
    <div className={cx('kl-code-block', wrapLines && 'is-wrapping', className)} data-language={language}>
      {(language || copyable) && (
        <div className="kl-code-block-top">
          <span className="kl-code-block-lang">{language}</span>
          {copyable && button}
        </div>
      )}
      <pre className="kl-code-block-pre" tabIndex={0}>
        {/* key: other code (or language) = a new <code>. React doesn't reconcile the highlighter's spans */}
        <code key={`${language ?? ''}:${codeText}`} ref={codeRef} className={language ? `language-${language}` : undefined}>
          {codeText}
        </code>
      </pre>
      <span className="kl-sr" aria-live="polite">
        {announcement}
      </span>
    </div>
  );
}
