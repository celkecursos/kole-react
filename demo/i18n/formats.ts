/**
 * Demo formatters in the active language (the topbar picker's). They live at
 * module level, like a fixed `Intl.NumberFormat`, but read the language at
 * formatting time: switching the language changes dates and numbers without recreating anything. The currency
 * stays the format's (real), only the writing changes (`R$ 1.234,50` ·
 * `R$1,234.50`).
 */
import { dateFormat, numberFormat, activeLanguage, localeOf } from '../../src';

/** `Intl.NumberFormat` in the active language. */
export const numberInLanguage = (options?: Intl.NumberFormatOptions) => ({
  format: (value: number | bigint) => numberFormat(activeLanguage(), options).format(value),
});

/** `Intl.DateTimeFormat` in the active language. */
export const dateInLanguage = (options?: Intl.DateTimeFormatOptions) => ({
  format: (data?: Date | number) => dateFormat(activeLanguage(), options).format(data),
});

/** The `Intl` locale of the active language (`en-US`, `pt-BR`…), for `toLocaleString`. */
export const activeLocale = () => localeOf(activeLanguage());
