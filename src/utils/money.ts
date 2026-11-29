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
export function formatCurrency(value: number, options: CurrencyOptions = {}): string {
  const { currency: currency = 'BRL', sign, compact, cents: cents = true, noSymbol: withoutSymbol, language: language = activeLanguage() } = options;
  const decimals = compact ? undefined : cents ? 2 : 0;
  const f = numberFormat(language, {
    ...(withoutSymbol ? {} : { style: 'currency', currency }),
    ...(compact ? { notation: 'compact', maximumFractionDigits: 1 } : { minimumFractionDigits: decimals, maximumFractionDigits: decimals }),
  });
  const v = Object.is(value, -0) ? 0 : value;
  const text = f.format(Math.abs(v));
  // `−0,00` doesn't exist: whatever rounds to zero comes out without a sign
  const zero = Number(f.format(Math.abs(v)).replace(/[^\d]/g, '')) === 0;
  if (v < 0 && !zero) return `${MINUS_SIGN}${text}`;
  if (sign && v > 0 && !zero) return `+${text}`;
  return text;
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
export function formatPercent(value: number, options: PercentOptions = {}): string {
  const { decimals: decimals = 1, sign, fraction, language: language = activeLanguage() } = options;
  const f = numberFormat(language, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const points = fraction ? value * 100 : value;
  const text = `${f.format(Math.abs(points))}%`;
  const zero = Number(f.format(Math.abs(points)).replace(/[^\d]/g, '')) === 0;
  if (points < 0 && !zero) return `${MINUS_SIGN}${text}`;
  if (sign && points > 0 && !zero) return `+${text}`;
  return text;
}

/** Change from `anterior` to `atual`, in points (`10 → 12` = `20`). `null` when `anterior` is zero. */
export function percentChange(current: number, previous: number): number | null {
  if (!previous) return null;
  return ((current - previous) / Math.abs(previous)) * 100;
}

/**
 * Splits `total` into `n` installments with exact cents: the rounding
 * difference goes to the first one (`100 / 3` → `33,34 · 33,33 · 33,33`).
 */
export function splitInstallments(total: number, n: number): number[] {
  if (n < 1) return [];
  const cents = Math.round(total * 100);
  const base = Math.trunc(cents / n);
  const rest = cents - base * n;
  return Array.from({ length: n }, (_, i) => (base + (i === 0 ? rest : 0)) / 100);
}

/** Sum without the floating-point error (`0.1 + 0.2` = `0.3`), rounding to cents. */
export function sumCurrency(values: readonly number[]): number {
  return values.reduce((s, v) => s + Math.round(v * 100), 0) / 100;
}
