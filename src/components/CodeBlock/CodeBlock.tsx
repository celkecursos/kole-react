import { useEffect, useRef, useState } from 'react';
import { cx } from '../../utils/cx';
import { Button } from '../Button/Button';
import { useToastOpcional } from '../Toast/Toast';
import './CodeBlock.css';
import { useMessages } from '../../i18n/context';

export interface CodeBlockProps {
  code: string;
  /** Nome no topo (ex.: `sql`, `tsx`). Vai também em `date-linguagem` e na classe `language-*`, para um realce do app. */
  language?: string;
  /** Botão de copiar. Padrão: `true`. */
  copyable?: boolean;
  /** Quebra as linhas longas em vez de rolar para o lado. */
  wrapLines?: boolean;
  className?: string;
}

/**
 * Bloco de código com a linguagem e o botão de copiar. Sem realce de sintaxe (o app pode
 * aplicar o dele). Serve de componente `code`/`pre` para um renderizador de Markdown.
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
