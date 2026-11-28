import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { formatCurrency, type CurrencyOptions } from '../../utils/money';
import { Button, type ButtonProps } from '../Button/Button';
import './Money.css';
import { useLanguage, useMessages } from '../../i18n/context';

interface ContextoValores {
  ocultos: boolean;
  alternar: () => void;
  definir: (ocultos: boolean) => void;
}

const Contexto = createContext<ContextoValores | null>(null);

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
export function AmountsProvider({ children, defaultHidden: ocultosInicial = false, storageKey: chave }: AmountsProviderProps) {
  const [ocultos, setOcultos] = useState(() => {
    if (!chave) return ocultosInicial;
    try {
      const salvo = localStorage.getItem(chave);
      return salvo === null ? ocultosInicial : salvo === '1';
    } catch {
      return ocultosInicial;
    }
  });
  useEffect(() => {
    if (!chave) return;
    try {
      localStorage.setItem(chave, ocultos ? '1' : '0');
    } catch {
      /* navegação privada: vale só nesta sessão */
    }
  }, [chave, ocultos]);
  const alternar = useCallback(() => setOcultos((v) => !v), []);
  const valor = useMemo(() => ({ ocultos, alternar, definir: setOcultos }), [ocultos, alternar]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

/** `{ ocultos, alternar, definir }` of the nearest `AmountsProvider` (outside one, nothing is hidden). */
export function useHiddenAmounts(): ContextoValores {
  return useContext(Contexto) ?? { ocultos: false, alternar: () => {}, definir: () => {} };
}

export type HideAmountsButtonProps = Omit<ButtonProps, 'onClick' | 'icon' | 'pressed' | 'children'>;

/** Eye that hides and shows the `AmountsProvider`'s amounts. */
export function HideAmountsButton({ label: rotulo, appearance: aparencia = 'text', severity: severidade = 'secondary', ...resto }: HideAmountsButtonProps) {
  const { ocultos, alternar } = useHiddenAmounts();
  const t = useMessages();
  const texto = ocultos ? t.valor.mostrar : t.valor.ocultar;
  return (
    <Button
      {...resto}
      label={rotulo}
      aria-label={rotulo ? undefined : texto}
      tooltip={rotulo ? undefined : texto}
      icon={ocultos ? 'eye-off' : 'eye'}
      appearance={aparencia}
      severity={severidade}
      pressed={ocultos}
      onClick={alternar}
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
export function Money({ value: valor, colorize: colorir, type: tipo, hidden: oculto, size: tamanho = 'normal', strong: forte, strikethrough: riscado, className, sign: sinal, ...opcoes }: MoneyProps) {
  const ctx = useHiddenAmounts();
  const escondido = oculto ?? ctx.ocultos;
  // with a type, the number counts as absolute and the sign comes from the type
  const numero = tipo === 'expense' ? -Math.abs(valor) : tipo === 'income' ? Math.abs(valor) : valor;
  const idioma = useLanguage();
  const t = useMessages();
  const texto = formatCurrency(numero, { language: idioma, ...opcoes, sign: sinal ?? (tipo === 'income' || undefined) });
  // with `type`, colors by default (turn it off with colorir={false})
  const comCor = tipo !== 'neutral' && (colorir ?? !!tipo);
  const sentido = !comCor ? null : numero > 0 ? 'entrada' : numero < 0 ? 'saida' : null;
  const cheio = opcoes.compact ? formatCurrency(numero, { language: idioma, ...opcoes, compact: false }) : undefined;
  return (
    <span
      className={cx('kl-money', `kl-money--${tamanho}`, sentido && `kl-money--${sentido}`, forte && 'kl-money--strong', riscado && 'kl-money--strikethrough', escondido && 'is-oculto', className)}
      title={escondido ? undefined : cheio}
    >
      {escondido ? (
        <>
          <span aria-hidden="true">{opcoes.noSymbol ? '' : 'R$ '}••••</span>
          <span className="kl-sr">{t.valor.oculto}</span>
        </>
      ) : (
        texto
      )}
    </span>
  );
}
