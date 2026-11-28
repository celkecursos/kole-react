/**
 * Demo formatters in the active language (the topbar picker's). They live at
 * module level, like a fixed `Intl.NumberFormat`, but read the language at
 * formatting time: switching the language changes dates and numbers without recreating anything. The currency
 * stays the format's (real), only the writing changes (`R$ 1.234,50` ·
 * `R$1,234.50`).
 */
import { dateFormat, numberFormat, activeLanguage, localeOf } from '../../src';

/** `Intl.NumberFormat` in the active language. */
export const numeroNoIdioma = (opcoes?: Intl.NumberFormatOptions) => ({
  format: (valor: number | bigint) => numberFormat(activeLanguage(), opcoes).format(valor),
});

/** `Intl.DateTimeFormat` in the active language. */
export const dataNoIdioma = (opcoes?: Intl.DateTimeFormatOptions) => ({
  format: (data?: Date | number) => dateFormat(activeLanguage(), opcoes).format(data),
});

/** The `Intl` locale of the active language (`en-US`, `pt-BR`…), for `toLocaleString`. */
export const localeAtivo = () => localeOf(activeLanguage());
