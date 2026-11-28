import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { portal } from '../../utils/portal';

const FOCAVEIS =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

let abertos = 0;
// stack of open overlays: Esc belongs to the topmost
const pilha: symbol[] = [];

export interface SobreposicaoProps {
  aoDispensar?: () => void;
  /** Esc and a click on the backdrop close it. */
  dismissible?: boolean;
  rotuloId?: string;
  descricaoId?: string;
  /** Element that gets focus on open (CSS selector inside the panel). */
  focoInicial?: string;
  className?: string;
  /** Extra class on the backdrop (e.g. side panel alignment). */
  classeMascara?: string;
  children: ReactNode;
}

/**
 * Backdrop + modal panel: portal into <body>, locks scrolling, traps focus
 * (Tab cycles inside) and returns focus to the opener on close.
 */
export function Sobreposicao({
  aoDispensar,
  dismissible: dispensavel = true,
  rotuloId,
  descricaoId,
  focoInicial,
  className,
  classeMascara,
  children,
}: SobreposicaoProps) {
  const painel = useRef<HTMLDivElement>(null);
  // who had focus on open: read on the first render, before the `autoFocus`
  // of a dialog field moves focus into it
  const [anterior] = useState(() => (typeof document === 'undefined' ? null : (document.activeElement as HTMLElement | null)));
  const dispensar = useRef({ aoDispensar, dispensavel });
  dispensar.current = { aoDispensar, dispensavel };

  // Esc on the document: works even when focus fell to <body> (e.g. the
  // focused element left the screen when the dialog content changed)
  useEffect(() => {
    const eu = Symbol('sobreposicao');
    pilha.push(eu);
    const h = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape' || pilha[pilha.length - 1] !== eu || e.defaultPrevented) return;
      if (painel.current?.contains(document.activeElement)) return; // the panel's onKeyDown handles it
      if (dispensar.current.dispensavel) dispensar.current.aoDispensar?.();
    };
    document.addEventListener('keydown', h);
    return () => {
      document.removeEventListener('keydown', h);
      pilha.splice(pilha.indexOf(eu), 1);
    };
  }, []);

  useEffect(() => {
    abertos++;
    document.body.style.overflow = 'hidden';
    const el = painel.current;
    const alvo =
      (focoInicial && el?.querySelector<HTMLElement>(focoInicial)) ||
      el?.querySelector<HTMLElement>('[data-foco-inicial]') ||
      el?.querySelector<HTMLElement>('.kl-dialog-body ' + FOCAVEIS.split(',').join(', .kl-dialog-body ')) ||
      el;
    alvo?.focus();
    return () => {
      abertos--;
      if (!abertos) document.body.style.overflow = '';
      anterior?.focus?.();
    };
    // abre uma vez por montagem
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const aoTeclar = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape' && dispensavel) {
      e.stopPropagation();
      aoDispensar?.();
      return;
    }
    if (e.key !== 'Tab' || !painel.current) return;
    const lista = [...painel.current.querySelectorAll<HTMLElement>(FOCAVEIS)].filter((n) => n.offsetParent !== null);
    if (!lista.length) {
      e.preventDefault();
      return;
    }
    const primeiro = lista[0];
    const ultimo = lista[lista.length - 1];
    if (e.shiftKey && document.activeElement === primeiro) {
      e.preventDefault();
      ultimo.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault();
      primeiro.focus();
    }
  };

  return portal(
    <div
      className={classeMascara ? `kl-overlay ${classeMascara}` : 'kl-overlay'}
      onMouseDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (dispensavel) aoDispensar?.();
        else {
          // doesn't close from outside: a little shake signals the buttons must be used
          const el = painel.current;
          el?.classList.remove('kl-overlay-reject');
          void el?.offsetWidth;
          el?.classList.add('kl-overlay-reject');
        }
      }}
    >
      <div
        ref={painel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={rotuloId}
        aria-describedby={descricaoId}
        tabIndex={-1}
        className={className}
        onKeyDown={aoTeclar}
      >
        {children}
      </div>
    </div>,
  );
}
