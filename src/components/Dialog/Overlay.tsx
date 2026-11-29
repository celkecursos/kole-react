import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { portal } from '../../utils/portal';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

let open = 0;
// stack of open overlays: Esc belongs to the topmost
const stack: symbol[] = [];

export interface OverlayProps {
  onDismiss?: () => void;
  /** Esc and a click on the backdrop close it. */
  dismissible?: boolean;
  labelId?: string;
  descriptionId?: string;
  /** Element that gets focus on open (CSS selector inside the panel). */
  initialFocus?: string;
  className?: string;
  /** Extra class on the backdrop (e.g. side panel alignment). */
  maskClass?: string;
  children: ReactNode;
}

/**
 * Backdrop + modal panel: portal into <body>, locks scrolling, traps focus
 * (Tab cycles inside) and returns focus to the opener on close.
 */
export function Overlay({
  onDismiss,
  dismissible: dismissible = true,
  labelId,
  descriptionId,
  initialFocus,
  className,
  maskClass,
  children,
}: OverlayProps) {
  const panel = useRef<HTMLDivElement>(null);
  // who had focus on open: read on the first render, before the `autoFocus`
  // of a dialog field moves focus into it
  const [previous] = useState(() => (typeof document === 'undefined' ? null : (document.activeElement as HTMLElement | null)));
  const dismiss = useRef({ onDismiss, dismissible });
  dismiss.current = { onDismiss, dismissible };

  // Esc on the document: works even when focus fell to <body> (e.g. the
  // focused element left the screen when the dialog content changed)
  useEffect(() => {
    const eu = Symbol('sobreposicao');
    stack.push(eu);
    const h = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape' || stack[stack.length - 1] !== eu || e.defaultPrevented) return;
      if (panel.current?.contains(document.activeElement)) return; // the panel's onKeyDown handles it
      if (dismiss.current.dismissible) dismiss.current.onDismiss?.();
    };
    document.addEventListener('keydown', h);
    return () => {
      document.removeEventListener('keydown', h);
      stack.splice(stack.indexOf(eu), 1);
    };
  }, []);

  useEffect(() => {
    open++;
    document.body.style.overflow = 'hidden';
    const el = panel.current;
    const target =
      (initialFocus && el?.querySelector<HTMLElement>(initialFocus)) ||
      el?.querySelector<HTMLElement>('[data-foco-inicial]') ||
      el?.querySelector<HTMLElement>('.kl-dialog-body ' + FOCUSABLE.split(',').join(', .kl-dialog-body ')) ||
      el;
    target?.focus();
    return () => {
      open--;
      if (!open) document.body.style.overflow = '';
      previous?.focus?.();
    };
    // abre uma vez por montagem
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape' && dismissible) {
      e.stopPropagation();
      onDismiss?.();
      return;
    }
    if (e.key !== 'Tab' || !panel.current) return;
    const list = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((n) => n.offsetParent !== null);
    if (!list.length) {
      e.preventDefault();
      return;
    }
    const first = list[0];
    const last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return portal(
    <div
      className={maskClass ? `kl-overlay ${maskClass}` : 'kl-overlay'}
      onMouseDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (dismissible) onDismiss?.();
        else {
          // doesn't close from outside: a little shake signals the buttons must be used
          const el = panel.current;
          el?.classList.remove('kl-overlay-reject');
          void el?.offsetWidth;
          el?.classList.add('kl-overlay-reject');
        }
      }}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        className={className}
        onKeyDown={onKeyDown}
      >
        {children}
      </div>
    </div>,
  );
}
