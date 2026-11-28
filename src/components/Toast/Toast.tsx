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

const ICONE: Record<SevToast, string> = {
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
  severity: severidade,
  color: cor,
  appearance: aparencia = 'soft',
  title: titulo,
  detail: detalhe,
  icon: icone,
  variant: modelo = 'compact',
  time: tempo,
  actions: acoes,
  onClose: aoFechar,
  children,
  className,
  ...resto
}: ToastProps) {
  const t = useMessages();
  const tom = cor ?? severidade ?? 'primary';
  const ic = icone === false ? null : (icone ?? (severidade ? ICONE[severidade] : null));
  const fechar = aoFechar && (
    <button type="button" className="kl-toast-close" aria-label={t.toast.fechar} onClick={aoFechar}>
      <Icon icon="x" />
    </button>
  );
  const corpo = (
    <>
      {detalhe && <span className="kl-toast-detail">{detalhe}</span>}
      {children}
      {acoes && <div className="kl-toast-actions">{acoes}</div>}
    </>
  );

  return (
    <div className={cx('kl-toast', `kl-toast--${tom}`, `kl-toast--${aparencia}`, modelo === 'header' && 'kl-toast--header', className)} {...resto}>
      {modelo === 'header' ? (
        <>
          <div className="kl-toast-head">
            {ic && <Icon icon={ic} className="kl-toast-icon" />}
            <strong className="kl-toast-title">{titulo}</strong>
            {tempo && <small className="kl-toast-time">{tempo}</small>}
            {fechar}
          </div>
          <div className="kl-toast-body">{corpo}</div>
        </>
      ) : (
        <>
          {ic && <Icon icon={ic} className="kl-toast-icon" />}
          <div className="kl-toast-body">
            {titulo && <strong className="kl-toast-title">{titulo}</strong>}
            {corpo}
          </div>
          {fechar}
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
  saindo: boolean;
}

export interface ToastApi {
  show: (o: ToastOptions) => number;
  success: (titulo: string, detalhe?: string) => number;
  info: (titulo: string, detalhe?: string) => number;
  warning: (titulo: string, detalhe?: string) => number;
  danger: (titulo: string, detalhe?: string) => number;
  close: (id: number) => void;
}

const Ctx = createContext<ToastApi | null>(null);

const MAX_VISIVEIS = 4;
let seq = 0;

/** Provides `useToast()` and renders the stack. Already included in `UiProvider`. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [itens, setItens] = useState<ItemToast[]>([]);
  const timers = useRef(new Map<number, { t?: number; resta: number; start: number }>());

  const remover = useCallback((id: number) => {
    setItens((l) => l.map((t) => (t.id === id ? { ...t, saindo: true } : t)));
    window.setTimeout(() => setItens((l) => l.filter((t) => t.id !== id)), 180);
    const tm = timers.current.get(id);
    if (tm?.t) window.clearTimeout(tm.t);
    timers.current.delete(id);
  }, []);

  const agendar = useCallback(
    (id: number, ms: number) => {
      if (ms <= 0) return;
      const t = window.setTimeout(() => remover(id), ms);
      timers.current.set(id, { t, resta: ms, start: Date.now() });
    },
    [remover],
  );

  const pausar = (id: number) => {
    const tm = timers.current.get(id);
    if (!tm?.t) return;
    window.clearTimeout(tm.t);
    timers.current.set(id, { resta: tm.resta - (Date.now() - tm.start), start: Date.now() });
  };
  const retomar = (id: number) => {
    const tm = timers.current.get(id);
    if (tm && !tm.t) agendar(id, Math.max(tm.resta, 1500));
  };

  const mostrar = useCallback(
    (o: ToastOptions) => {
      const id = ++seq;
      const severidade = o.severity ?? 'info';
      const duracao = o.duration ?? (severidade === 'danger' ? 8000 : 5000);
      setItens((l) => [...l, { ...o, id, severity: severidade, duration: duracao, position: o.position ?? 'top-right', saindo: false }]);
      agendar(id, duracao);
      return id;
    },
    [agendar],
  );

  const api = useMemo<ToastApi>(
    () => ({
      show: mostrar,
      success: (titulo, detalhe) => mostrar({ severity: 'success', title: titulo, detail: detalhe }),
      info: (titulo, detalhe) => mostrar({ severity: 'info', title: titulo, detail: detalhe }),
      warning: (titulo, detalhe) => mostrar({ severity: 'warning', title: titulo, detail: detalhe }),
      danger: (titulo, detalhe) => mostrar({ severity: 'danger', title: titulo, detail: detalhe }),
      close: remover,
    }),
    [mostrar, remover],
  );

  useEffect(() => {
    const mapa = timers.current;
    return () => mapa.forEach((tm) => tm.t && window.clearTimeout(tm.t));
  }, []);

  const ultimo = itens[itens.length - 1];
  // one stack per position, in the order they appear
  const posicoes = [...new Set(itens.map((t) => t.position))];

  return (
    <Ctx.Provider value={api}>
      {children}
      {portal(
        <>
          <div className="kl-sr" aria-live="polite">
            {ultimo && ultimo.severity !== 'danger' ? `${ultimo.title}. ${ultimo.detail ?? ''}` : ''}
          </div>
          {posicoes.map((pos) => {
            const daqui = itens.filter((t) => t.position === pos);
            const visiveis = daqui.slice(-MAX_VISIVEIS);
            const ocultos = daqui.length - visiveis.length;
            return (
              <div key={pos} className={cx('kl-toasts', `kl-toasts--${pos}`)}>
                {visiveis.map((t) => (
                  <Toast
                    key={t.id}
                    severity={t.severity}
                    color={t.color}
                    appearance={t.appearance}
                    icon={t.icon}
                    title={t.title}
                    detail={t.detail}
                    className={t.saindo ? 'is-saindo' : undefined}
                    role={t.severity === 'danger' ? 'alert' : undefined}
                    onMouseEnter={() => pausar(t.id)}
                    onMouseLeave={() => retomar(t.id)}
                    onFocus={() => pausar(t.id)}
                    onBlur={() => retomar(t.id)}
                    onClose={() => remover(t.id)}
                  />
                ))}
                {ocultos > 0 && (
                  <div className="kl-toast-more">
                    e mais {ocultos} {ocultos === 1 ? 'aviso' : 'avisos'}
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
export function useToastOpcional(): ToastApi | null {
  return useContext(Ctx);
}
