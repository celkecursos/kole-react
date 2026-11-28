/**
 * Library languages and the React-free pieces of multi-language support: interpolation,
 * plurals and `Intl` formatters cached per language.
 */

/** Languages with a ready-made dictionary in the library. */
export type BuiltinLanguage = 'pt-BR' | 'en' | 'es';

/**
 * Active language. Besides the three built-in ones, the system can add another (e.g.
 * `'fr'`) by passing its texts in `PreferencesProvider`'s `messages`; whatever's
 * missing comes out in English.
 */
export type Language = BuiltinLanguage | (string & {});

export const BUILTIN_LANGUAGES: readonly BuiltinLanguage[] = ['pt-BR', 'en', 'es'];

/**
 * Library language when the system doesn't choose another: the default of
 * `defaultLanguage`, of components outside the provider and of the utilities.
 */
export const DEFAULT_LANGUAGE: BuiltinLanguage = 'en';

let idiomaAtual: Language = DEFAULT_LANGUAGE;

/**
 * The app's active language: the one of `PreferencesProvider` (or `UiProvider`) and,
 * outside it, `en`. It's the default of the utilities (`formatCurrency`,
 * `relativeTime`, `validate`…) when `language` isn't passed.
 */
export function activeLanguage(): Language {
  return idiomaAtual;
}

/** Internal: `PreferencesProvider` records the active language here. */
export function registrarIdioma(idioma: Language): void {
  idiomaAtual = idioma;
}

/** Plural forms (`Intl.PluralRules` categories); `other` is required and serves as the fallback. */
export interface Plural {
  zero?: string;
  one?: string;
  two?: string;
  few?: string;
  many?: string;
  other: string;
}

/** `Intl` locale for the language (`en` → `en-US`, `es` → `es-ES`; others as they come). */
export function localeOf(idioma: Language): string {
  return idioma === 'en' ? 'en-US' : idioma === 'es' ? 'es-ES' : idioma;
}

/** `'Page {current} of {total}'` + `{ current: 2, total: 9 }` → `'Page 2 of 9'`. A key without a value stays as is. */
export function interpolate(modelo: string, valores?: Record<string, string | number>): string {
  if (!valores) return modelo;
  return modelo.replace(/\{(\w+)\}/g, (inteiro, chave: string) => (chave in valores ? String(valores[chave]) : inteiro));
}

const cache = new Map<string, unknown>();
function emCache<T>(chave: string, criar: () => T): T {
  let v = cache.get(chave) as T | undefined;
  if (v === undefined) {
    v = criar();
    cache.set(chave, v);
  }
  return v;
}

/** The language's `Intl.NumberFormat`, created once per combination of options. */
export function numberFormat(idioma: Language, opcoes?: Intl.NumberFormatOptions): Intl.NumberFormat {
  return emCache(`n|${idioma}|${JSON.stringify(opcoes ?? {})}`, () => new Intl.NumberFormat(localeOf(idioma), opcoes));
}

/** The language's `Intl.DateTimeFormat`, created once per combination of options. */
export function dateFormat(idioma: Language, opcoes?: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  return emCache(`d|${idioma}|${JSON.stringify(opcoes ?? {})}`, () => new Intl.DateTimeFormat(localeOf(idioma), opcoes));
}

/** `Intl.ListFormat` (`a, b e c` · `a, b and c` · `a, b y c`). */
export function listFormat(idioma: Language, tipo: 'conjunction' | 'disjunction' = 'conjunction'): Intl.ListFormat {
  return emCache(`l|${idioma}|${tipo}`, () => new Intl.ListFormat(localeOf(idioma), { style: 'long', type: tipo }));
}

function regrasPlural(idioma: Language): Intl.PluralRules {
  return emCache(`p|${idioma}`, () => new Intl.PluralRules(localeOf(idioma)));
}

/**
 * The right plural form for `n`, already with `{n}` (formatted in the language) and the
 * other values replaced: `{ one: '{n} item', other: '{n} items' }`.
 */
export function pluralize(idioma: Language, n: number, formas: Plural, valores?: Record<string, string | number>): string {
  const forma = formas[regrasPlural(idioma).select(n) as keyof Plural] ?? formas.other;
  return interpolate(forma, { n: numberFormat(idioma).format(n), ...valores });
}

/** The 7 weekdays, starting on Sunday, in the requested format (`short` = `dom.`/`Sun`). */
export function weekdayNames(idioma: Language, formato: 'narrow' | 'short' | 'long' = 'short'): string[] {
  const f = dateFormat(idioma, { weekday: formato });
  // 2023-01-01 was a Sunday
  return Array.from({ length: 7 }, (_, i) => f.format(new Date(2023, 0, 1 + i)));
}

/** The 12 months (`long` = janeiro/January). */
export function monthNames(idioma: Language, formato: 'narrow' | 'short' | 'long' = 'long'): string[] {
  const f = dateFormat(idioma, { month: formato });
  return Array.from({ length: 12 }, (_, i) => f.format(new Date(2023, i, 1)));
}
