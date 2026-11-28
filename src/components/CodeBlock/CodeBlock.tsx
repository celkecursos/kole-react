import { useEffect, useRef, useState } from 'react';
import { cx } from '../../utils/cx';
import { Button } from '../Button/Button';
import { useToastOpcional } from '../Toast/Toast';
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
export function CodeBlock({ code: codigo, language: linguagem, copyable: copiavel = true, wrapLines: quebrarLinhas, className }: CodeBlockProps) {
  const t = useMessages();
  const toast = useToastOpcional();
  const [copiado, setCopiado] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(codigo);
      setCopiado(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopiado(false), 2000);
    } catch {
      toast?.danger(t.comum.naoFoiPossivelCopiar, t.comum.copiaBloqueada);
    }
  };

  return (
    <div className={cx('kl-code-block', quebrarLinhas && 'is-quebrando', className)} data-language={linguagem}>
      {(linguagem || copiavel) && (
        <div className="kl-code-block-top">
          <span className="kl-code-block-lang">{linguagem}</span>
          {copiavel && (
            <Button
              label={copiado ? t.comum.copiado : t.comum.copiar}
              icon={copiado ? 'check' : 'copy'}
              severity="secondary"
              appearance="text"
              size="small"
              aria-label={copiado ? t.codigo.copiado : t.codigo.copiar}
              onClick={copiar}
            />
          )}
        </div>
      )}
      <pre className="kl-code-block-pre" tabIndex={0}>
        <code className={linguagem ? `language-${linguagem}` : undefined}>{codigo}</code>
      </pre>
      <span className="kl-sr" aria-live="polite">
        {copiado ? t.codigo.copiado : ''}
      </span>
    </div>
  );
}
