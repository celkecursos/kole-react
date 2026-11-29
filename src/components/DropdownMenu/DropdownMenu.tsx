import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from 'react';
import { portal } from '../../utils/portal';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import { useClickOutside } from '../../utils/useClickOutside';
import { Button, type ButtonProps, type ButtonDefaults, type ButtonSeverity } from '../Button/Button';
import { ButtonGroup } from '../ButtonGroup/ButtonGroup';
import './DropdownMenu.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export interface DropdownMenuItem {
  /** Returned in `onSelect` (without an id, the label goes). */
  id?: string;
  /** `item` (default) · `title` = section header · `divider` · `text` = non-clickable line. */
  type?: 'item' | 'title' | 'divider' | 'text';
  label?: string;
  icon?: IconProp;
  /** Small text on the right (shortcut, count). */
  extra?: string;
  /** Becomes a link (`<a href>`) instead of a button. */
  href?: string;
  active?: boolean;
  disabled?: boolean;
  destructive?: boolean;
}

export type MenuDirection = 'bottom' | 'top' | 'right' | 'left';
export type MenuAlign = 'start' | 'center' | 'end';
/**
 * When the menu closes on its own: `always` (picking an item or clicking outside) ·
 * `inside` (only when picking an item) · `outside` (only when clicking outside) · `manual`
 * (only via its own button or Esc).
 */
export type MenuCloseOn = 'always' | 'inside' | 'outside' | 'manual';

/** Props a custom trigger (`trigger`) must spread on its button. */
export interface MenuTriggerProps {
  ref: RefObject<HTMLButtonElement | null>;
  'aria-haspopup': 'menu' | 'dialog';
  'aria-expanded': boolean;
  'aria-controls'?: string;
  disabled?: boolean;
  onClick: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
}

export interface DropdownMenuProps extends ButtonDefaults {
  label?: string;
  icon?: IconProp;
  /** Tooltip bubble — use it on icon-only triggers. */
  tooltip?: string;
  'aria-label'?: string;
  items?: DropdownMenuItem[];
  onSelect?: (id: string) => void;
  /** Free content in the panel (text, form). The function receives `close`. */
  children?: ReactNode | ((close: () => void) => ReactNode);
  /** Split button: main action + an arrow that opens the menu. */
  split?: boolean;
  onMainClick?: () => void;
  /** Where the panel opens; flips to the opposite side if it doesn't fit. */
  direction?: MenuDirection;
  align?: MenuAlign;
  /** Alignment from 64rem up (the previous one applies below that). */
  largeScreenAlign?: MenuAlign;
  closeOn?: MenuCloseOn;
  /** `[along, away]` in px (e.g. `[10, 20]`). */
  offset?: [number, number];
  /** In the split button, `parent` anchors the panel to the whole group instead of just the arrow. */
  reference?: 'trigger' | 'parent';
  /** Dark panel. */
  dark?: boolean;
  /** Color of the focused/active item (colored panel). */
  color?: ButtonSeverity;
  shadow?: ButtonProps['shadow'];
  /** Hides the trigger's arrow. */
  noArrow?: boolean;
  /** Minimum width of the panel (e.g. `'16rem'`). */
  menuWidth?: string;
  disabled?: boolean;
  /** Custom trigger in place of `Button` (e.g. a tab). Spread the props on the `<button>`. */
  trigger?: (props: MenuTriggerProps, open: boolean) => ReactNode;
  className?: string;
}

interface Pos {
  top: number;
  left: number;
  direction: MenuDirection;
}

const ARROW: Record<MenuDirection, string> = {
  bottom: 'chevron-down',
  top: 'chevron-up',
  right: 'chevron-right',
  left: 'chevron-left',
};
const MARGIN = 8;
const ITEM_SELECTOR = '[role="menuitem"]:not([aria-disabled="true"])';
const FOCUSABLE_SELECTOR = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

function position(r: DOMRect, w: number, h: number, direction: MenuDirection, alignment: MenuAlign, [ao, pushAway]: [number, number]): Pos {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const gap = 4 + pushAway;
  let dir = direction;
  // flips to the opposite side when it doesn't fit and fits on the other side
  if (dir === 'bottom' && r.bottom + gap + h > vh && r.top - gap - h >= 0) dir = 'top';
  else if (dir === 'top' && r.top - gap - h < 0 && r.bottom + gap + h <= vh) dir = 'bottom';
  else if (dir === 'right' && r.right + gap + w > vw && r.left - gap - w >= 0) dir = 'left';
  else if (dir === 'left' && r.left - gap - w < 0 && r.right + gap + w <= vw) dir = 'right';

  let top: number;
  let left: number;
  if (dir === 'bottom' || dir === 'top') {
    top = dir === 'bottom' ? r.bottom + gap : r.top - gap - h;
    left = alignment === 'start' ? r.left : alignment === 'end' ? r.right - w : r.left + r.width / 2 - w / 2;
    left += ao;
  } else {
    left = dir === 'right' ? r.right + gap : r.left - gap - w;
    top = alignment === 'end' ? r.bottom - h : alignment === 'center' ? r.top + r.height / 2 - h / 2 : r.top;
    top += ao;
  }
  // never leaves the window
  left = Math.max(MARGIN, Math.min(left, vw - w - MARGIN));
  top = Math.max(MARGIN, Math.min(top, vh - h - MARGIN));
  return { top, left, direction: dir };
}

/**
 * Dropdown menu: a button that opens a list of actions, or a free-form
 * panel (text, form). Split, in 4 directions, alignable, with
 * configurable closing and arrow navigation.
 */
export function DropdownMenu({
  label,
  icon,
  tooltip,
  'aria-label': ariaLabel,
  items,
  onSelect,
  children,
  split: split = false,
  onMainClick,
  direction: direction = 'bottom',
  align: align = 'start',
  largeScreenAlign,
  closeOn: closing = 'always',
  offset: offset = [0, 0],
  reference: reference = 'trigger',
  dark: dark = false,
  color,
  shadow,
  noArrow: withoutArrow = false,
  menuWidth,
  disabled,
  trigger: customTrigger,
  className,
  severity,
  appearance,
  format,
  size,
}: DropdownMenuProps) {
  const t = useMessages();
  const id = useId();
  const root = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<Pos | null>(null);
  // focus on open: first or last item (up arrow on the trigger)
  const initialFocus = useRef<'primeiro' | 'ultimo'>('primeiro');
  const isMenu = !!items?.length;
  const [ao, pushAway] = offset;

  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) trigger.current?.focus();
  }, []);

  const measure = useCallback(() => {
    const anchor = reference === 'parent' ? root.current : trigger.current;
    const el = panel.current;
    if (!anchor || !el) return;
    const large = largeScreenAlign && window.matchMedia('(min-width: 64rem)').matches;
    setPos(position(anchor.getBoundingClientRect(), el.offsetWidth, el.offsetHeight, direction, large ? largeScreenAlign : align, [ao, pushAway]));
  }, [reference, direction, align, largeScreenAlign, ao, pushAway]);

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

  // once positioned, moves focus into the panel
  const positioned = !!pos;
  useEffect(() => {
    if (!positioned || !panel.current) return;
    const list = panel.current.querySelectorAll<HTMLElement>(isMenu ? ITEM_SELECTOR : FOCUSABLE_SELECTOR);
    const target = initialFocus.current === 'ultimo' ? list[list.length - 1] : list[0];
    (target ?? panel.current).focus({ preventScroll: true });
  }, [positioned, isMenu]);

  useClickOutside([root, panel], open && (closing === 'always' || closing === 'outside'), () => close(false));

  // Esc closes even with focus outside the panel (e.g. manual closing)
  useEffect(() => {
    if (!open) return;
    const esc = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [open, close]);

  const toggle = () => {
    initialFocus.current = 'primeiro';
    setOpen((a) => !a);
  };

  const triggerKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    initialFocus.current = e.key === 'ArrowUp' ? 'ultimo' : 'primeiro';
    setOpen(true);
  };

  const panelKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
      return;
    }
    const el = panel.current;
    if (!el) return;
    if (e.key === 'Tab') {
      // leaving the panel with Tab closes it and returns focus to the page's normal order
      const focusables = Array.from(el.querySelectorAll<HTMLElement>(isMenu ? ITEM_SELECTOR : FOCUSABLE_SELECTOR));
      const current = document.activeElement;
      if (isMenu || !focusables.length || (e.shiftKey ? current === focusables[0] : current === focusables[focusables.length - 1])) {
        if (e.shiftKey) e.preventDefault();
        close();
      }
      return;
    }
    if (!isMenu) return;
    const list = Array.from(el.querySelectorAll<HTMLElement>(ITEM_SELECTOR));
    if (!list.length) return;
    const i = list.indexOf(document.activeElement as HTMLElement);
    let next: number | null = null;
    if (e.key === 'ArrowDown') next = (i + 1) % list.length;
    else if (e.key === 'ArrowUp') next = (i - 1 + list.length) % list.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = list.length - 1;
    if (next === null) return;
    e.preventDefault();
    list[next].focus();
  };

  const select = (item: DropdownMenuItem) => {
    if (item.disabled) return;
    onSelect?.(item.id ?? item.label ?? '');
    if (closing === 'always' || closing === 'inside') close();
  };

  const arrow = !withoutArrow && <Icon icon={ARROW[direction]} className="kl-dropdown-arrow" />;
  const triggerProps: MenuTriggerProps = {
    ref: trigger,
    'aria-haspopup': isMenu ? 'menu' : 'dialog',
    'aria-expanded': open,
    'aria-controls': open ? id : undefined,
    disabled,
    onClick: toggle,
    onKeyDown: triggerKey,
  };
  const defaults = { severity, appearance, format, size, shadow };

  let buttonNode: ReactNode;
  if (customTrigger) {
    buttonNode = customTrigger(triggerProps, open);
  } else if (split) {
    const arrowButton = (
      <Button
        {...triggerProps}
        className={cx('kl-dropdown-divider', open && 'is-open')}
        icon={ARROW[direction]}
        aria-label={ariaLabel ?? (label ? interpolate(t.menu.moreOptionsFor, { name: label }) : t.menu.moreOptions)}
      />
    );
    buttonNode = (
      <ButtonGroup severity={severity} appearance={appearance} format={format} size={size} label={label}>
        {direction === 'left' && arrowButton}
        <Button label={label} icon={icon} shadow={shadow} disabled={disabled} onClick={onMainClick} />
        {direction !== 'left' && arrowButton}
      </ButtonGroup>
    );
  } else {
    buttonNode = (
      <Button {...triggerProps} {...defaults} icon={icon} tooltip={tooltip} aria-label={ariaLabel ?? (!label ? tooltip : undefined)} className={cx(open && 'is-open')}>
        {label || arrow ? (
          <>
            {direction === 'left' && arrow}
            {label}
            {direction !== 'left' && arrow}
          </>
        ) : undefined}
      </Button>
    );
  }

  return (
    <span ref={root} className={cx('kl-dropdown', className)}>
      {buttonNode}
      {open &&
        portal(
          <div
            ref={panel}
            id={id}
            role={isMenu ? 'menu' : 'dialog'}
            aria-label={label ?? ariaLabel ?? tooltip}
            tabIndex={-1}
            className={cx(
              'kl-dropdown-panel',
              dark && 'kl-dropdown-panel--dark',
              color && 'kl-dropdown-panel--colored',
              color && color !== 'primary' && `kl-dropdown-panel--${color}`,
              pos && `kl-dropdown-panel--${pos.direction}`,
            )}
            style={{ top: pos?.top ?? 0, left: pos?.left ?? 0, minWidth: menuWidth, visibility: pos ? undefined : 'hidden' }}
            onKeyDown={panelKey}
          >
            {items?.map((item, i) => {
              const type = item.type ?? 'item';
              if (type === 'divider') return <div key={i} role="separator" className="kl-dropdown-ln" />;
              if (type === 'title')
                return (
                  <div key={i} role="presentation" className="kl-dropdown-title">
                    {item.label}
                  </div>
                );
              if (type === 'text')
                return (
                  <div key={i} role="presentation" className="kl-dropdown-text">
                    <Icon icon={item.icon} />
                    {item.label}
                  </div>
                );
              const content = (
                <>
                  <Icon icon={item.icon} />
                  <span className="kl-dropdown-label">{item.label}</span>
                  {item.extra && <span className="kl-dropdown-extra">{item.extra}</span>}
                </>
              );
              const props = {
                role: 'menuitem',
                tabIndex: -1,
                className: cx('kl-dropdown-item', item.active && 'is-active', item.destructive && 'is-destructive'),
                'aria-current': item.active ? ('true' as const) : undefined,
                'aria-disabled': item.disabled || undefined,
                onClick: () => select(item),
              };
              return item.href && !item.disabled ? (
                <a key={item.id ?? i} href={item.href} {...props}>
                  {content}
                </a>
              ) : (
                <button key={item.id ?? i} type="button" {...props}>
                  {content}
                </button>
              );
            })}
            {typeof children === 'function' ? children(() => close()) : children}
          </div>,
        )}
    </span>
  );
}
