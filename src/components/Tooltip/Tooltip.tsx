import { isValidElement, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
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
const V_GAP = 48;
const H_GAP = 160;
const DISTANCE = 6;
/** Minimum distance (px) between the tooltip and the edge of the screen. */
const EDGE = 8;

/**
 * How far (px) a tooltip above/below its target has to move sideways to stay on the screen:
 * positive = to the left. The arrow moves the other way, so it keeps pointing at the target.
 */
function edgeShift(box: DOMRect, viewportWidth: number): number {
  if (box.right > viewportWidth - EDGE) return Math.min(box.right - (viewportWidth - EDGE), box.left - EDGE);
  if (box.left < EDGE) return box.left - EDGE;
  return 0;
}

function position(r: DOMRect, preferred: TooltipPlacement): Pos {
  let side = preferred;
  if (side === 'top' && r.top < V_GAP) side = 'bottom';
  else if (side === 'bottom' && window.innerHeight - r.bottom < V_GAP) side = 'top';
  else if (side === 'right' && window.innerWidth - r.right < H_GAP) side = 'left';
  else if (side === 'left' && r.left < H_GAP) side = 'right';
  const cx_ = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  if (side === 'top') return { top: r.top - DISTANCE, left: cx_, side };
  if (side === 'bottom') return { top: r.bottom + DISTANCE, left: cx_, side };
  if (side === 'right') return { top: cy, left: r.right + DISTANCE, side };
  return { top: cy, left: r.left - DISTANCE, side };
}

/** Tooltip on hover/focus of the wrapped element. */
export function Tooltip({ text, children, delay = 350, position: placementValue = 'top', color = 'default' }: TooltipProps) {
  const target = useRef<HTMLSpanElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [pos, setPos] = useState<Pos | null>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const [shift, setShift] = useState(0);

  // near the edge of the screen the bubble slides inward (top/bottom only)
  useLayoutEffect(() => {
    if (!pos || !bubble.current || (pos.side !== 'top' && pos.side !== 'bottom')) {
      setShift(0);
      return;
    }
    setShift(edgeShift(bubble.current.getBoundingClientRect(), window.innerWidth));
  }, [pos]);

  const open = (immediate: boolean) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => {
        const el = target.current;
        if (!el) return;
        // measures its own child (the target span can be larger than it)
        const measured = (el.firstElementChild as HTMLElement | null) ?? el;
        setPos(position(measured.getBoundingClientRect(), placementValue));
      },
      immediate ? 0 : delay,
    );
  };
  const close = () => {
    window.clearTimeout(timer.current);
    setPos(null);
  };

  useEffect(() => {
    if (!pos) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', esc);
    window.addEventListener('scroll', close, true);
    return () => {
      window.removeEventListener('keydown', esc);
      window.removeEventListener('scroll', close, true);
    };
  }, [pos]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  if (!text) return <>{children}</>;

  // a disabled element gets neither focus nor events: the target itself takes over
  const disabledChild = isValidElement<{ disabled?: boolean }>(children) && !!children.props.disabled;

  return (
    <span
      ref={target}
      className="kl-tooltip-target"
      tabIndex={disabledChild ? 0 : undefined}
      onMouseEnter={() => open(false)}
      onMouseLeave={close}
      onFocus={() => open(true)}
      onBlur={close}
      onPointerDown={close}
    >
      {children}
      {pos &&
        portal(
          <div
            ref={bubble}
            className={cx('kl-tooltip', `kl-tooltip--${pos.side}`, color !== 'default' && `kl-tooltip--${color}`)}
            style={{ top: pos.top, left: pos.left - shift, '--kl-tooltip-shift': `${shift}px` } as CSSProperties}
            aria-hidden="true"
          >
            {text}
          </div>,
        )}
    </span>
  );
}
