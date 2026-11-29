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
export function Loading({ message: messageProp, logo, blocking: blocking = false, className }: LoadingProps) {
  const t = useMessages();
  const message = messageProp ?? t.common.loading;
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!blocking) return;
    const previous = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    return () => previous?.focus?.();
  }, [blocking]);

  const content = (
    <div
      className={cx('kl-loading', blocking && 'kl-loading--overlay', className)}
      role="status"
      aria-busy={blocking || undefined}
      onKeyDown={blocking ? (e) => e.key === 'Tab' && e.preventDefault() : undefined}
    >
      <div className="kl-loading-panel" ref={panel} tabIndex={-1}>
        <span className="kl-loading-stack">
          {logo ? <img className="kl-loading-logo" src={logo} alt="" aria-hidden="true" /> : <span className="kl-loading-ring" aria-hidden="true" />}
          <span className="kl-loading-dash" aria-hidden="true" />
          <span className="kl-loading-text">
            <span>{message}</span>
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

  return blocking ? portal(content) : content;
}
