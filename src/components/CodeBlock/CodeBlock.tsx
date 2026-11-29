import { useEffect, useRef, useState } from 'react';
import { cx } from '../../utils/cx';
import { Button } from '../Button/Button';
import { useOptionalToast } from '../Toast/Toast';
import './CodeBlock.css';
import { useMessages } from '../../i18n/context';

export interface CodeBlockProps {
  code: string;
  /**
   * Name at the top (e.g. `sql`, `tsx`). Also goes into `date-linguagem` and the `language-*` class, for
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
 * Code block with the language and a copy button. No syntax highlighting (the app can
 * apply its own). Works as the `code`/`pre` component of a Markdown renderer.
 */
export function CodeBlock({ code: codeText, language, copyable: copyable = true, wrapLines, className }: CodeBlockProps) {
  const t = useMessages();
  const toast = useOptionalToast();
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(codeText);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast?.danger(t.common.copyFailed, t.common.clipboardBlocked);
    }
  };

  return (
    <div className={cx('kl-code-block', wrapLines && 'is-wrapping', className)} data-language={language}>
      {(language || copyable) && (
        <div className="kl-code-block-top">
          <span className="kl-code-block-lang">{language}</span>
          {copyable && (
            <Button
              label={copied ? t.common.copied : t.common.copy}
              icon={copied ? 'check' : 'copy'}
              severity="secondary"
              appearance="text"
              size="small"
              aria-label={copied ? t.codeBlock.copied : t.codeBlock.copy}
              onClick={copy}
            />
          )}
        </div>
      )}
      <pre className="kl-code-block-pre" tabIndex={0}>
        <code className={language ? `language-${language}` : undefined}>{codeText}</code>
      </pre>
      <span className="kl-sr" aria-live="polite">
        {copied ? t.codeBlock.copied : ''}
      </span>
    </div>
  );
}
