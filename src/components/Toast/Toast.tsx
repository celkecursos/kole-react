import { Icon, type IconProp } from '../../utils/Icon';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { portal } from '../../utils/portal';
import { cx } from '../../utils/cx';
import type { Severity } from '../../utils/types';
import './Toast.css';
import { useMessages } from '../../i18n/context';

type SevToast = Exclude<Severity, 'neutral'>;

export type ToastColor = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'accent' | 'dark';
/** `soft` (default) = light tint of the color · `default` = neutral background, icon in the color · `solid` · `translucent` = frosted glass. */
export type ToastAppearance = 'soft' | 'default' | 'solid' | 'translucent';
export type ToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'middle-left'
  | 'middle-center'
  | 'middle-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

const ICON: Record<SevToast, string> = {
  success: 'circle-check',
  info: 'info',
  warning: 'triangle-alert',
  danger: 'circle-x',
};

export interface ToastProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Sets the default icon and color. */
  severity?: SevToast;
  /** Color in place of the one from the severity. */
  color?: ToastColor;
  appearance?: ToastAppearance;
  title?: ReactNode;
  detail?: ReactNode;
  /** Icon in place of the severity's; `false` removes it. */
  icon?: IconProp | false;
  /** `header` = top line with icon, title, time and ×; the detail goes below. */
  variant?: 'compact' | 'header';
  /** When it happened (e.g. "há 11 min"), in the header layout. */
  time?: string;
  /** Buttons or links below the text. */
  actions?: ReactNode;
  /** Shows the × and is called on close. */
  onClose?: () => void;
}

/**
 * The notice card. Shows up on its own via `useToast()`; use it directly for a
 * fixed notice on the page.
 */
export function Toast({
  severity,
  color,
  appearance: appearance = 'soft',
  title,
  detail,
  icon,
  variant: template = 'compact',
  time,
  actions,
  onClose,
  children,
  className,
  ...rest
}: ToastProps) {
  const t = useMessages();
  const tone = color ?? severity ?? 'primary';
  const ic = icon === false ? null : (icon ?? (severity ? ICON[severity] : null));
  const close = onClose && (
    <button type="button" className="kl-toast-close" aria-label={t.toast.close} onClick={onClose}>
      <Icon icon="x" />
    </button>
  );
  const body = (
    <>
      {detail && <span className="kl-toast-detail">{detail}</span>}
      {children}
      {actions && <div className="kl-toast-actions">{actions}</div>}
    </>
  );

  return (
    <div className={cx('kl-toast', `kl-toast--${tone}`, `kl-toast--${appearance}`, template === 'header' && 'kl-toast--header', className)} {...rest}>
      {template === 'header' ? (
        <>
          <div className="kl-toast-head">
            {ic && <Icon icon={ic} className="kl-toast-icon" />}
            <strong className="kl-toast-title">{title}</strong>
            {time && <small className="kl-toast-time">{time}</small>}
            {close}
          </div>
          <div className="kl-toast-body">{body}</div>
        </>
      ) : (
        <>
          {ic && <Icon icon={ic} className="kl-toast-icon" />}
          <div className="kl-toast-body">
            {title && <strong className="kl-toast-title">{title}</strong>}
            {body}
          </div>
          {close}
        </>
      )}
    </div>
  );
}

export interface ToastOptions {
  severity?: SevToast;
  title: string;
  detail?: string;
  /** ms until it goes away on its own. 0 = only closes on the ×. */
  duration?: number;
  /** Screen corner/side. Default: `top-direita`. */
  position?: ToastPosition;
  color?: ToastColor;
  appearance?: ToastAppearance;
  /** Icon in place of the severity's; `false` removes it. */
  icon?: IconProp | false;
}

interface ItemToast extends ToastOptions {
  id: number;
  severity: SevToast;
  position: ToastPosition;
  leaving: boolean;
}

export interface ToastApi {
  show: (o: ToastOptions) => number;
  success: (title: string, detail?: string) => number;
  info: (title: string, detail?: string) => number;
  warning: (title: string, detail?: string) => number;
  danger: (title: string, detail?: string) => number;
  close: (id: number) => void;
}

const Ctx = createContext<ToastApi | null>(null);

const MAX_VISIBLE = 4;
let seq = 0;

/** Provides `useToast()` and renders the stack. Already included in `UiProvider`. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ItemToast[]>([]);
  const timers = useRef(new Map<number, { t?: number; remaining: number; start: number }>());

  const remove = useCallback((id: number) => {
    setItems((l) => l.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    window.setTimeout(() => setItems((l) => l.filter((t) => t.id !== id)), 180);
    const tm = timers.current.get(id);
    if (tm?.t) window.clearTimeout(tm.t);
    timers.current.delete(id);
  }, []);

  const schedule = useCallback(
    (id: number, ms: number) => {
      if (ms <= 0) return;
      const t = window.setTimeout(() => remove(id), ms);
      timers.current.set(id, { t, remaining: ms, start: Date.now() });
    },
    [remove],
  );

  const pause = (id: number) => {
    const tm = timers.current.get(id);
    if (!tm?.t) return;
    window.clearTimeout(tm.t);
    timers.current.set(id, { remaining: tm.remaining - (Date.now() - tm.start), start: Date.now() });
  };
  const resume = (id: number) => {
    const tm = timers.current.get(id);
    if (tm && !tm.t) schedule(id, Math.max(tm.remaining, 1500));
  };

  const show = useCallback(
    (o: ToastOptions) => {
      const id = ++seq;
      const severity = o.severity ?? 'info';
      const duration = o.duration ?? (severity === 'danger' ? 8000 : 5000);
      setItems((l) => [...l, { ...o, id, severity, duration, position: o.position ?? 'top-right', leaving: false }]);
      schedule(id, duration);
      return id;
    },
    [schedule],
  );

  const api = useMemo<ToastApi>(
    () => ({
      show,
      success: (title, detail) => show({ severity: 'success', title, detail }),
      info: (title, detail) => show({ severity: 'info', title, detail }),
      warning: (title, detail) => show({ severity: 'warning', title, detail }),
      danger: (title, detail) => show({ severity: 'danger', title, detail }),
      close: remove,
    }),
    [show, remove],
  );

  useEffect(() => {
    const map = timers.current;
    return () => map.forEach((tm) => tm.t && window.clearTimeout(tm.t));
  }, []);

  const last = items[items.length - 1];
  // one stack per position, in the order they appear
  const positions = [...new Set(items.map((t) => t.position))];

  return (
    <Ctx.Provider value={api}>
      {children}
      {portal(
        <>
          <div className="kl-sr" aria-live="polite">
            {last && last.severity !== 'danger' ? `${last.title}. ${last.detail ?? ''}` : ''}
          </div>
          {positions.map((pos) => {
            const fromHere = items.filter((t) => t.position === pos);
            const visible = fromHere.slice(-MAX_VISIBLE);
            const hidden = fromHere.length - visible.length;
            return (
              <div key={pos} className={cx('kl-toasts', `kl-toasts--${pos}`)}>
                {visible.map((t) => (
                  <Toast
                    key={t.id}
                    severity={t.severity}
                    color={t.color}
                    appearance={t.appearance}
                    icon={t.icon}
                    title={t.title}
                    detail={t.detail}
                    className={t.leaving ? 'is-leaving' : undefined}
                    role={t.severity === 'danger' ? 'alert' : undefined}
                    onMouseEnter={() => pause(t.id)}
                    onMouseLeave={() => resume(t.id)}
                    onFocus={() => pause(t.id)}
                    onBlur={() => resume(t.id)}
                    onClose={() => remove(t.id)}
                  />
                ))}
                {hidden > 0 && (
                  <div className="kl-toast-more">
                    e mais {hidden} {hidden === 1 ? 'aviso' : 'avisos'}
                  </div>
                )}
              </div>
            );
          })}
        </>,
      )}
    </Ctx.Provider>
  );
}

/** `const toast = useToast(); toast.success('Saved successfully');` */
export function useToast(): ToastApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useToast precisa de <ProvedorToast> (ou <ProvedorUi>) acima na árvore.');
  return ctx;
}

/** Same as `useToast`, but returns `null` outside the provider. */
export function useOptionalToast(): ToastApi | null {
  return useContext(Ctx);
}
