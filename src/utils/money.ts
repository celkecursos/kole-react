/**
 * Money and percentage. Formatters are cached per language and
 * combination of options: creating an `Intl.NumberFormat` per cell is costly.
 * The language only changes the formatting (`R$ 1.234,50` · `R$1,234.50`); the currency comes
 * from `currency` (BRL by default).
 */
import { numberFormat, activeLanguage, type Language } from '../i18n/languages';

export interface CurrencyOptions {
  /** ISO 4217 code. Default `BRL`. */
  currency?: string;
  /** `+ R$ 10,00` for positives (negatives always get `−`). */
  sign?: boolean;
  /** `R$ 12,4 mil` · `R$ 1,2 mi` (keep the full value in `title`). */
  compact?: boolean;
  /** Default `true`. `false` rounds to whole reais. */
  cents?: boolean;
  /** Without the symbol: `1.234,56`. */
  noSymbol?: boolean;
  /** Formatting language. Default: the app's active language, `en` outside the provider. */
  language?: Language;
}

/** The typographic minus sign (U+2212): more readable than the hyphen in value columns. */
export const MINUS_SIGN = '−';

/**
 * `1234.5` → `R$ 1.234,50` · `-80` → `−R$ 80,00` · with `sign`: `+R$ 10,00`.
 * The space after `R$` is non-breaking (the line doesn't break in the middle of the value).
 */
export function formatCurrency(valor: number, opcoes: CurrencyOptions = {}): string {
  const { currency: moeda = 'BRL', sign: sinal, compact: compacto, cents: centavos = true, noSymbol: semSimbolo, language: idioma = activeLanguage() } = opcoes;
  const casas = compacto ? undefined : centavos ? 2 : 0;
  const f = numberFormat(idioma, {
    ...(semSimbolo ? {} : { style: 'currency', currency: moeda }),
    ...(compacto ? { notation: 'compact', maximumFractionDigits: 1 } : { minimumFractionDigits: casas, maximumFractionDigits: casas }),
  });
  const v = Object.is(valor, -0) ? 0 : valor;
  const texto = f.format(Math.abs(v));
  // `−0,00` doesn't exist: whatever rounds to zero comes out without a sign
  const zero = Number(f.format(Math.abs(v)).replace(/[^\d]/g, '')) === 0;
  if (v < 0 && !zero) return `${MINUS_SIGN}${texto}`;
  if (sinal && v > 0 && !zero) return `+${texto}`;
  return texto;
}

export interface PercentOptions {
  /** Decimal places. Default `1`. */
  decimals?: number;
  /** `+12,5%` for positives. */
  sign?: boolean;
  /** `value` is already a fraction (`0.125` = 12,5%). Default: in points (`12.5`). */
  fraction?: boolean;
  /** Formatting language. Default: the app's active language, `en` outside the provider. */
  language?: Language;
}

/** `12.5` → `12,5%` · `-3` → `−3,0%` · with `fraction`: `0.125` → `12,5%`. */
export function formatPercent(valor: number, opcoes: PercentOptions = {}): string {
  const { decimals: casas = 1, sign: sinal, fraction: fracao, language: idioma = activeLanguage() } = opcoes;
  const f = numberFormat(idioma, { minimumFractionDigits: casas, maximumFractionDigits: casas });
  const pontos = fracao ? valor * 100 : valor;
  const texto = `${f.format(Math.abs(pontos))}%`;
  const zero = Number(f.format(Math.abs(pontos)).replace(/[^\d]/g, '')) === 0;
  if (pontos < 0 && !zero) return `${MINUS_SIGN}${texto}`;
  if (sinal && pontos > 0 && !zero) return `+${texto}`;
  return texto;
}

/** Change from `anterior` to `atual`, in points (`10 → 12` = `20`). `null` when `anterior` is zero. */
export function percentChange(atual: number, anterior: number): number | null {
  if (!anterior) return null;
  return ((atual - anterior) / Math.abs(anterior)) * 100;
}

/**
 * Splits `total` into `n` installments with exact cents: the rounding
 * difference goes to the first one (`100 / 3` → `33,34 · 33,33 · 33,33`).
 */
export function splitInstallments(total: number, n: number): number[] {
  if (n < 1) return [];
  const centavos = Math.round(total * 100);
  const base = Math.trunc(centavos / n);
  const resto = centavos - base * n;
  return Array.from({ length: n }, (_, i) => (base + (i === 0 ? resto : 0)) / 100);
}

/** Sum without the floating-point error (`0.1 + 0.2` = `0.3`), rounding to cents. */
export function sumCurrency(valores: readonly number[]): number {
  return valores.reduce((s, v) => s + Math.round(v * 100), 0) / 100;
}
