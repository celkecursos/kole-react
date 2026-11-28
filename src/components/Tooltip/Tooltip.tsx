import { isValidElement, useEffect, useRef, useState, type ReactNode } from 'react';
import { portal } from '../../utils/portal';
import { cx } from '../../utils/cx';
import './Tooltip.css';

export type TooltipPlacement = 'top' | 'right' | 'bottom' | 'left';
export type TooltipColor = 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'accent' | 'light';

export interface TooltipProps {
  /** Bubble text (accepts formatted content). Empty = no tooltip (the child renders as is). */
  text?: ReactNode;
  children: ReactNode;
  /** Delay before opening on hover, in ms. */
  delay?: number;
  /** Preferred side; flips to the opposite if it doesn't fit. Default: `top`. */
  position?: TooltipPlacement;
  color?: TooltipColor;
}

interface Pos {
  top: number;
  left: number;
  side: TooltipPlacement;
}

/** Minimum space (px) for the tooltip to fit on a side before flipping to the other. */
const FOLGA_V = 48;
const FOLGA_H = 160;
const DISTANCIA = 6;

function posicionar(r: DOMRect, preferido: TooltipPlacement): Pos {
  let lado = preferido;
  if (lado === 'top' && r.top < FOLGA_V) lado = 'bottom';
  else if (lado === 'bottom' && window.innerHeight - r.bottom < FOLGA_V) lado = 'top';
  else if (lado === 'right' && window.innerWidth - r.right < FOLGA_H) lado = 'left';
  else if (lado === 'left' && r.left < FOLGA_H) lado = 'right';
  const cx_ = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  if (lado === 'top') return { top: r.top - DISTANCIA, left: cx_, side: lado };
  if (lado === 'bottom') return { top: r.bottom + DISTANCIA, left: cx_, side: lado };
  if (lado === 'right') return { top: cy, left: r.right + DISTANCIA, side: lado };
  return { top: cy, left: r.left - DISTANCIA, side: lado };
}

/** Tooltip on hover/focus of the wrapped element. */
export function Tooltip({ text: texto, children, delay: atraso = 350, position: posicao = 'top', color: cor = 'default' }: TooltipProps) {
  const alvo = useRef<HTMLSpanElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [pos, setPos] = useState<Pos | null>(null);

  const abrir = (imediato: boolean) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => {
        const el = alvo.current;
        if (!el) return;
        // measures its own child (the target span can be larger than it)
        const medido = (el.firstElementChild as HTMLElement | null) ?? el;
        setPos(posicionar(medido.getBoundingClientRect(), posicao));
      },
      imediato ? 0 : atraso,
    );
  };
  const fechar = () => {
    window.clearTimeout(timer.current);
    setPos(null);
  };

  useEffect(() => {
    if (!pos) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && fechar();
    window.addEventListener('keydown', esc);
    window.addEventListener('scroll', fechar, true);
    return () => {
      window.removeEventListener('keydown', esc);
      window.removeEventListener('scroll', fechar, true);
    };
  }, [pos]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  if (!texto) return <>{children}</>;

  // a disabled element gets neither focus nor events: the target itself takes over
  const filhoDesabilitado = isValidElement<{ disabled?: boolean }>(children) && !!children.props.disabled;

  return (
    <span
      ref={alvo}
      className="kl-tooltip-target"
      tabIndex={filhoDesabilitado ? 0 : undefined}
      onMouseEnter={() => abrir(false)}
      onMouseLeave={fechar}
      onFocus={() => abrir(true)}
      onBlur={fechar}
      onPointerDown={fechar}
    >
      {children}
      {pos &&
        portal(
          <div
            className={cx('kl-tooltip', `kl-tooltip--${pos.side}`, cor !== 'default' && `kl-tooltip--${cor}`)}
            style={{ top: pos.top, left: pos.left }}
            aria-hidden="true"
          >
            {texto}
          </div>,
        )}
    </span>
  );
}
