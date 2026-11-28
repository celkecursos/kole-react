import {
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from 'react';
import { portal } from '../../utils/portal';
import { cx } from '../../utils/cx';
import { useCliqueFora } from '../../utils/useClickOutside';
import './Popover.css';

export type PopoverPlacement = 'top' | 'right' | 'bottom' | 'left';
export type PopoverColor = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'accent' | 'dark';
/** `default` · `header` = only the title in the color · `solid` = whole popover in the color · `soft` = light tint of the color. */
export type PopoverAppearance = 'default' | 'header' | 'solid' | 'soft';
/**
 * `click` = opens/closes on click; also closes when clicking outside or Esc ·
 * `focus` = closes on the next click anywhere · `hover` = opens with the
 * mouse over it or with keyboard focus.
 */
export type PopoverTrigger = 'click' | 'focus' | 'hover';

export interface PopoverProps {
  /** The element that opens the popover (button, icon, avatar…). */
  children: ReactNode;
  title?: ReactNode;
  content: ReactNode;
  /** Preferred side; flips to the opposite if it doesn't fit. */
  position?: PopoverPlacement;
  color?: PopoverColor;
  appearance?: PopoverAppearance;
  trigger?: PopoverTrigger;
  /** Maximum width (default `17rem`). */
  width?: string;
  className?: string;
}

interface Pos {
  top: number;
  left: number;
  side: PopoverPlacement;
  /** arrow offset along the side, in px */
  seta: number;
}

const OPOSTO: Record<PopoverPlacement, PopoverPlacement> = { top: 'bottom', bottom: 'top', right: 'left', left: 'right' };
const DISTANCIA = 10;
const MARGEM = 8;

function cabe(r: DOMRect, w: number, h: number, lado: PopoverPlacement) {
  if (lado === 'top') return r.top - DISTANCIA - h >= MARGEM;
  if (lado === 'bottom') return r.bottom + DISTANCIA + h <= window.innerHeight - MARGEM;
  if (lado === 'left') return r.left - DISTANCIA - w >= MARGEM;
  return r.right + DISTANCIA + w <= window.innerWidth - MARGEM;
}

function posicionar(r: DOMRect, w: number, h: number, preferido: PopoverPlacement): Pos {
  const lado = cabe(r, w, h, preferido) || !cabe(r, w, h, OPOSTO[preferido]) ? preferido : OPOSTO[preferido];
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cx_ = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  let top: number;
  let left: number;
  if (lado === 'top' || lado === 'bottom') {
    top = lado === 'top' ? r.top - DISTANCIA - h : r.bottom + DISTANCIA;
    left = Math.max(MARGEM, Math.min(cx_ - w / 2, vw - w - MARGEM));
    return { top, left, side: lado, seta: cx_ - left };
  }
  left = lado === 'left' ? r.left - DISTANCIA - w : r.right + DISTANCIA;
  top = Math.max(MARGEM, Math.min(cy - h / 2, vh - h - MARGEM));
  return { top, left, side: lado, seta: cy - top };
}

/**
 * Popover with title and content, anchored to an element. Opens on
 * click, focus or hover; in 4 directions and in colors.
 */
export function Popover({
  children,
  title: titulo,
  content: conteudo,
  position: posicao = 'top',
  color: cor = 'primary',
  appearance: aparencia = 'default',
  trigger: gatilho = 'click',
  width: largura,
  className,
}: PopoverProps) {
  const id = useId();
  const alvo = useRef<HTMLSpanElement>(null);
  const balao = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [aberto, setAberto] = useState(false);
  const [pos, setPos] = useState<Pos | null>(null);

  const medir = useCallback(() => {
    const a = alvo.current;
    const b = balao.current;
    if (!a || !b) return;
    // measures its own child (the target span can be larger than it)
    const el = (a.firstElementChild as HTMLElement | null) ?? a;
    setPos(posicionar(el.getBoundingClientRect(), b.offsetWidth, b.offsetHeight, posicao));
  }, [posicao]);

  useLayoutEffect(() => {
    if (!aberto) {
      setPos(null);
      return;
    }
    medir();
    window.addEventListener('scroll', medir, true);
    window.addEventListener('resize', medir);
    return () => {
      window.removeEventListener('scroll', medir, true);
      window.removeEventListener('resize', medir);
    };
  }, [aberto, medir]);

  // Esc closes; with the `focus` trigger, any click closes
  useEffect(() => {
    if (!aberto) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setAberto(false);
    document.addEventListener('keydown', esc);
    if (gatilho !== 'focus') return () => document.removeEventListener('keydown', esc);
    // deferred: the very click that opened it can't close it
    const t = window.setTimeout(() => document.addEventListener('pointerdown', fechar), 0);
    function fechar(e: PointerEvent) {
      if (alvo.current?.contains(e.target as Node)) return;
      setAberto(false);
    }
    return () => {
      window.clearTimeout(t);
      document.removeEventListener('keydown', esc);
      document.removeEventListener('pointerdown', fechar);
    };
  }, [aberto, gatilho]);

  useCliqueFora([alvo, balao], aberto && gatilho === 'click', () => setAberto(false));
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const passar = gatilho === 'hover';
  const abrirLogo = () => {
    window.clearTimeout(timer.current);
    setAberto(true);
  };
  // delay on leaving: gives time to move the mouse onto the popover
  const fecharDepois = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAberto(false), 120);
  };

  const filhoDesabilitado = isValidElement<{ disabled?: boolean }>(children) && !!children.props.disabled;
  const filho = isValidElement(children)
    ? cloneElement(children as ReactElement<Record<string, unknown>>, {
        'aria-expanded': passar ? undefined : aberto,
        'aria-describedby': aberto ? id : undefined,
      })
    : children;

  return (
    <span
      ref={alvo}
      className="kl-popover-target"
      // a disabled button gets neither focus nor events: the target itself takes over
      tabIndex={filhoDesabilitado ? 0 : undefined}
      onClick={passar ? undefined : () => setAberto((a) => !a)}
      onMouseEnter={passar ? abrirLogo : undefined}
      onMouseLeave={passar ? fecharDepois : undefined}
      onFocus={passar ? abrirLogo : undefined}
      onBlur={passar ? fecharDepois : undefined}
    >
      {filho}
      {aberto &&
        portal(
          <div
            ref={balao}
            id={id}
            role={passar ? 'tooltip' : 'dialog'}
            aria-label={typeof titulo === 'string' ? titulo : undefined}
            className={cx(
              'kl-popover',
              cor !== 'primary' && `kl-popover--${cor}`,
              aparencia !== 'default' && `kl-popover--${aparencia}`,
              pos && `kl-popover--${pos.side}`,
              className,
            )}
            style={
              {
                top: pos?.top ?? 0,
                left: pos?.left ?? 0,
                maxWidth: largura,
                visibility: pos ? undefined : 'hidden',
                '--balao-seta': pos ? `${pos.seta}px` : undefined,
              } as CSSProperties
            }
            onMouseEnter={passar ? abrirLogo : undefined}
            onMouseLeave={passar ? fecharDepois : undefined}
            // the portal still bubbles in React: without this, clicking the popover would close it through the target
            onClick={(e) => e.stopPropagation()}
          >
            <span className="kl-popover-arrow" aria-hidden="true" />
            {titulo && <div className="kl-popover-title">{titulo}</div>}
            <div className="kl-popover-body">{conteudo}</div>
          </div>,
        )}
    </span>
  );
}
