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
import { useClickOutside } from '../../utils/useClickOutside';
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
  arrow: number;
}

const OPPOSITE: Record<PopoverPlacement, PopoverPlacement> = { top: 'bottom', bottom: 'top', right: 'left', left: 'right' };
const DISTANCE = 10;
const MARGIN = 8;

function fits(r: DOMRect, w: number, h: number, side: PopoverPlacement) {
  if (side === 'top') return r.top - DISTANCE - h >= MARGIN;
  if (side === 'bottom') return r.bottom + DISTANCE + h <= window.innerHeight - MARGIN;
  if (side === 'left') return r.left - DISTANCE - w >= MARGIN;
  return r.right + DISTANCE + w <= window.innerWidth - MARGIN;
}

function position(r: DOMRect, w: number, h: number, preferred: PopoverPlacement): Pos {
  const side = fits(r, w, h, preferred) || !fits(r, w, h, OPPOSITE[preferred]) ? preferred : OPPOSITE[preferred];
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cx_ = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  let top: number;
  let left: number;
  if (side === 'top' || side === 'bottom') {
    top = side === 'top' ? r.top - DISTANCE - h : r.bottom + DISTANCE;
    left = Math.max(MARGIN, Math.min(cx_ - w / 2, vw - w - MARGIN));
    return { top, left, side, arrow: cx_ - left };
  }
  left = side === 'left' ? r.left - DISTANCE - w : r.right + DISTANCE;
  top = Math.max(MARGIN, Math.min(cy - h / 2, vh - h - MARGIN));
  return { top, left, side, arrow: cy - top };
}

/**
 * Popover with title and content, anchored to an element. Opens on
 * click, focus or hover; in 4 directions and in colors.
 */
export function Popover({
  children,
  title,
  content,
  position: placementValue = 'top',
  color: color = 'primary',
  appearance: appearance = 'default',
  trigger: trigger = 'click',
  width,
  className,
}: PopoverProps) {
  const id = useId();
  const target = useRef<HTMLSpanElement>(null);
  const popover = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<Pos | null>(null);

  const measure = useCallback(() => {
    const a = target.current;
    const b = popover.current;
    if (!a || !b) return;
    // measures its own child (the target span can be larger than it)
    const el = (a.firstElementChild as HTMLElement | null) ?? a;
    setPos(position(el.getBoundingClientRect(), b.offsetWidth, b.offsetHeight, placementValue));
  }, [placementValue]);

  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    measure();
    window.addEventListener('scroll', measure, true);
    window.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('scroll', measure, true);
      window.removeEventListener('resize', measure);
    };
  }, [open, measure]);

  // Esc closes; with the `focus` trigger, any click closes
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', esc);
    if (trigger !== 'focus') return () => document.removeEventListener('keydown', esc);
    // deferred: the very click that opened it can't close it
    const t = window.setTimeout(() => document.addEventListener('pointerdown', close), 0);
    function close(e: PointerEvent) {
      if (target.current?.contains(e.target as Node)) return;
      setOpen(false);
    }
    return () => {
      window.clearTimeout(t);
      document.removeEventListener('keydown', esc);
      document.removeEventListener('pointerdown', close);
    };
  }, [open, trigger]);

  useClickOutside([target, popover], open && trigger === 'click', () => setOpen(false));
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const hover = trigger === 'hover';
  const openNow = () => {
    window.clearTimeout(timer.current);
    setOpen(true);
  };
  // delay on leaving: gives time to move the mouse onto the popover
  const closeAfter = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(false), 120);
  };

  const disabledChild = isValidElement<{ disabled?: boolean }>(children) && !!children.props.disabled;
  const child = isValidElement(children)
    ? cloneElement(children as ReactElement<Record<string, unknown>>, {
        'aria-expanded': hover ? undefined : open,
        'aria-describedby': open ? id : undefined,
      })
    : children;

  return (
    <span
      ref={target}
      className="kl-popover-target"
      // a disabled button gets neither focus nor events: the target itself takes over
      tabIndex={disabledChild ? 0 : undefined}
      onClick={hover ? undefined : () => setOpen((a) => !a)}
      onMouseEnter={hover ? openNow : undefined}
      onMouseLeave={hover ? closeAfter : undefined}
      onFocus={hover ? openNow : undefined}
      onBlur={hover ? closeAfter : undefined}
    >
      {child}
      {open &&
        portal(
          <div
            ref={popover}
            id={id}
            role={hover ? 'tooltip' : 'dialog'}
            aria-label={typeof title === 'string' ? title : undefined}
            className={cx(
              'kl-popover',
              color !== 'primary' && `kl-popover--${color}`,
              appearance !== 'default' && `kl-popover--${appearance}`,
              pos && `kl-popover--${pos.side}`,
              className,
            )}
            style={
              {
                top: pos?.top ?? 0,
                left: pos?.left ?? 0,
                maxWidth: width,
                visibility: pos ? undefined : 'hidden',
                '--balao-seta': pos ? `${pos.arrow}px` : undefined,
              } as CSSProperties
            }
            onMouseEnter={hover ? openNow : undefined}
            onMouseLeave={hover ? closeAfter : undefined}
            // the portal still bubbles in React: without this, clicking the popover would close it through the target
            onClick={(e) => e.stopPropagation()}
          >
            <span className="kl-popover-arrow" aria-hidden="true" />
            {title && <div className="kl-popover-title">{title}</div>}
            <div className="kl-popover-body">{content}</div>
          </div>,
        )}
    </span>
  );
}
