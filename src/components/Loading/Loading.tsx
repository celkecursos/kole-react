import { useEffect, useRef } from 'react';
import { portal } from '../../utils/portal';
import { cx } from '../../utils/cx';
import './Loading.css';
import { useMessages } from '../../i18n/context';

export interface LoadingProps {
  message?: string;
  /** Brand image (e.g. logo) in place of the ring. */
  logo?: string;
  /** Covers the whole page with an overlay and blocks interaction. */
  blocking?: boolean;
  className?: string;
}

/** Waiting indicator for a section/page. For lists, prefer Skeleton. */
export function Loading({ message: mensagemProp, logo, blocking: bloqueante = false, className }: LoadingProps) {
  const t = useMessages();
  const mensagem = mensagemProp ?? t.comum.carregando;
  const painel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!bloqueante) return;
    const anterior = document.activeElement as HTMLElement | null;
    painel.current?.focus();
    return () => anterior?.focus?.();
  }, [bloqueante]);

  const conteudo = (
    <div
      className={cx('kl-loading', bloqueante && 'kl-loading--overlay', className)}
      role="status"
      aria-busy={bloqueante || undefined}
      onKeyDown={bloqueante ? (e) => e.key === 'Tab' && e.preventDefault() : undefined}
    >
      <div className="kl-loading-panel" ref={painel} tabIndex={-1}>
        <span className="kl-loading-stack">
          {logo ? <img className="kl-loading-logo" src={logo} alt="" aria-hidden="true" /> : <span className="kl-loading-ring" aria-hidden="true" />}
          <span className="kl-loading-dash" aria-hidden="true" />
          <span className="kl-loading-text">
            <span>{mensagem}</span>
            <span className="kl-loading-points" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </span>
        </span>
      </div>
    </div>
  );

  return bloqueante ? portal(conteudo) : conteudo;
}
