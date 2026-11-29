import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { formatCurrency, type CurrencyOptions } from '../../utils/money';
import { Button, type ButtonProps } from '../Button/Button';
import './Money.css';
import { useLanguage, useMessages } from '../../i18n/context';

interface AmountsContext {
  hidden: boolean;
  toggle: () => void;
  set: (hidden: boolean) => void;
}

const Context = createContext<AmountsContext | null>(null);

export interface AmountsProviderProps {
  children: ReactNode;
  /** Starts with values hidden. Default `false`. */
  defaultHidden?: boolean;
  /**
   * `localStorage` key to remember the choice between visits. Without it, it lasts only while the page is
   * open.
   */
  storageKey?: string;
}

/** Holds the "hide amounts" state of an area: every `Money` inside it obeys `HideAmountsButton`. */
export function AmountsProvider({ children, defaultHidden: defaultHidden = false, storageKey: key }: AmountsProviderProps) {
  const [hidden, setHidden] = useState(() => {
    if (!key) return defaultHidden;
    try {
      const saved = localStorage.getItem(key);
      return saved === null ? defaultHidden : saved === '1';
    } catch {
      return defaultHidden;
    }
  });
  useEffect(() => {
    if (!key) return;
    try {
      localStorage.setItem(key, hidden ? '1' : '0');
    } catch {
      /* navegação privada: vale só nesta sessão */
    }
  }, [key, hidden]);
  const toggle = useCallback(() => setHidden((v) => !v), []);
  const value = useMemo(() => ({ hidden, toggle, set: setHidden }), [hidden, toggle]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** `{ ocultos, alternar, definir }` of the nearest `AmountsProvider` (outside one, nothing is hidden). */
export function useHiddenAmounts(): AmountsContext {
  return useContext(Context) ?? { hidden: false, toggle: () => {}, set: () => {} };
}

export type HideAmountsButtonProps = Omit<ButtonProps, 'onClick' | 'icon' | 'pressed' | 'children'>;

/** Eye that hides and shows the `AmountsProvider`'s amounts. */
export function HideAmountsButton({ label, appearance: appearance = 'text', severity: severity = 'secondary', ...rest }: HideAmountsButtonProps) {
  const { hidden, toggle } = useHiddenAmounts();
  const t = useMessages();
  const text = hidden ? t.money.show : t.money.hide;
  return (
    <Button
      {...rest}
      label={label}
      aria-label={label ? undefined : text}
      tooltip={label ? undefined : text}
      icon={hidden ? 'eye-off' : 'eye'}
      appearance={appearance}
      severity={severity}
      pressed={hidden}
      onClick={toggle}
    />
  );
}

export interface MoneyProps extends CurrencyOptions {
  value: number;
  /** Color by sign: green for positive, red for negative. Default: `true` with `type`, `false` without it. */
  colorize?: boolean;
  /**
   * Forces the direction, for values always stored as positive: `income` = inflow (+) · `expense` = outflow
   * (−) · `neutral` = no color or `+` (transfer).
   */
  type?: 'income' | 'expense' | 'neutral';
  /** Forces hidden/visible; without it, follows `AmountsProvider`. */
  hidden?: boolean;
  size?: 'small' | 'normal' | 'large' | 'accent';
  /** Strong text. */
  strong?: boolean;
  /** Struck through (e.g. a cancelled transaction). */
  strikethrough?: boolean;
  className?: string;
}

/**
 * Money amount: `R$ 1.234,56`, with the sign and color of income/expense and the
 * "hide amounts" of finance apps. Digits have a fixed width
 * (they line up in a column).
 */
export function Money({ value, colorize, type, hidden, size: size = 'normal', strong, strikethrough, className, sign, ...options }: MoneyProps) {
  const ctx = useHiddenAmounts();
  const isHidden = hidden ?? ctx.hidden;
  // with a type, the number counts as absolute and the sign comes from the type
  const number = type === 'expense' ? -Math.abs(value) : type === 'income' ? Math.abs(value) : value;
  const language = useLanguage();
  const t = useMessages();
  const text = formatCurrency(number, { language, ...options, sign: sign ?? (type === 'income' || undefined) });
  // with `type`, colors by default (turn it off with colorir={false})
  const withColor = type !== 'neutral' && (colorize ?? !!type);
  const direction = !withColor ? null : number > 0 ? 'entrada' : number < 0 ? 'saida' : null;
  const full = options.compact ? formatCurrency(number, { language, ...options, compact: false }) : undefined;
  return (
    <span
      className={cx('kl-money', `kl-money--${size}`, direction && `kl-money--${direction}`, strong && 'kl-money--strong', strikethrough && 'kl-money--strikethrough', isHidden && 'is-hidden', className)}
      title={isHidden ? undefined : full}
    >
      {isHidden ? (
        <>
          <span aria-hidden="true">{options.noSymbol ? '' : 'R$ '}••••</span>
          <span className="kl-sr">{t.money.hidden}</span>
        </>
      ) : (
        text
      )}
    </span>
  );
}
