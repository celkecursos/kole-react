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
  /** Começa com os valores escondidos. Padrão `false`. */
  defaultHidden?: boolean;
  /**
   * Chave no `localStorage` para lembrar a escolha entre visitas. Sem ela, vale
   * só enquanto a página estiver aberta.
   */
  storageKey?: string;
}

/** Guarda o "ocultar valores" de uma área: todo `Money` dentro dela obedece ao `HideAmountsButton`. */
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

/** `{ ocultos, alternar, definir }` do `AmountsProvider` mais próximo (fora dele, nada fica oculto). */
export function useHiddenAmounts(): ContextoValores {
  return useContext(Contexto) ?? { ocultos: false, alternar: () => {}, definir: () => {} };
}

export type HideAmountsButtonProps = Omit<ButtonProps, 'onClick' | 'icon' | 'pressed' | 'children'>;

/** Olho que esconde e mostra os valores do `AmountsProvider`. */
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
  /**
   * Cor pelo sinal: verde no positivo, vermelho no negativo. Padrão: `true`
   * com `type`, `false` sem ele.
   */
  colorize?: boolean;
  /**
   * Força o sentido, para valores guardados sempre positivos: `income` = entrada (+) ·
   * `expense` = saída (−) · `neutral` = sem cor nem `+` (transferência).
   */
  type?: 'income' | 'expense' | 'neutral';
  /** Força oculto/visível; sem ele, segue o `AmountsProvider`. */
  hidden?: boolean;
  size?: 'small' | 'normal' | 'large' | 'accent';
  /** Texto forte. */
  strong?: boolean;
  /** Riscado (ex.: lançamento cancelado). */
  strikethrough?: boolean;
  className?: string;
}

/**
 * Valor em dinheiro: `R$ 1.234,56`, com sinal e cor de entrada/saída e o
 * "ocultar valores" dos apps de finanças. Os números têm largura fixa
 * (alinham em coluna).
 */
export function Money({ value: valor, colorize: colorir, type: tipo, hidden: oculto, size: tamanho = 'normal', strong: forte, strikethrough: riscado, className, sign: sinal, ...opcoes }: MoneyProps) {
  const ctx = useHiddenAmounts();
  const escondido = oculto ?? ctx.ocultos;
  // com tipo, o número vale em módulo e o sinal vem do tipo
  const numero = tipo === 'expense' ? -Math.abs(valor) : tipo === 'income' ? Math.abs(valor) : valor;
  const idioma = useLanguage();
  const t = useMessages();
  const texto = formatCurrency(numero, { language: idioma, ...opcoes, sign: sinal ?? (tipo === 'income' || undefined) });
  // com `type`, colore por padrão (desligue com colorir={false})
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
