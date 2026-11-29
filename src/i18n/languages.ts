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

let currentLanguage: Language = DEFAULT_LANGUAGE;

/**
 * The app's active language: the one of `PreferencesProvider` (or `UiProvider`) and,
 * outside it, `en`. It's the default of the utilities (`formatCurrency`,
 * `relativeTime`, `validate`…) when `language` isn't passed.
 */
export function activeLanguage(): Language {
  return currentLanguage;
}

/** Internal: `PreferencesProvider` records the active language here. */
export function registerLanguage(language: Language): void {
  currentLanguage = language;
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
export function localeOf(language: Language): string {
  return language === 'en' ? 'en-US' : language === 'es' ? 'es-ES' : language;
}

/** `'Page {current} of {total}'` + `{ current: 2, total: 9 }` → `'Page 2 of 9'`. A key without a value stays as is. */
export function interpolate(template: string, values?: Record<string, string | number>): string {
  if (!values) return template;
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in values ? String(values[key]) : whole));
}

const cache = new Map<string, unknown>();
function cached<T>(key: string, criar: () => T): T {
  let v = cache.get(key) as T | undefined;
  if (v === undefined) {
    v = criar();
    cache.set(key, v);
  }
  return v;
}

/** The language's `Intl.NumberFormat`, created once per combination of options. */
export function numberFormat(language: Language, options?: Intl.NumberFormatOptions): Intl.NumberFormat {
  return cached(`n|${language}|${JSON.stringify(options ?? {})}`, () => new Intl.NumberFormat(localeOf(language), options));
}

/** The language's `Intl.DateTimeFormat`, created once per combination of options. */
export function dateFormat(language: Language, options?: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  return cached(`d|${language}|${JSON.stringify(options ?? {})}`, () => new Intl.DateTimeFormat(localeOf(language), options));
}

/** `Intl.ListFormat` (`a, b e c` · `a, b and c` · `a, b y c`). */
export function listFormat(language: Language, type: 'conjunction' | 'disjunction' = 'conjunction'): Intl.ListFormat {
  return cached(`l|${language}|${type}`, () => new Intl.ListFormat(localeOf(language), { style: 'long', type }));
}

function regrasPlural(language: Language): Intl.PluralRules {
  return cached(`p|${language}`, () => new Intl.PluralRules(localeOf(language)));
}

/**
 * The right plural form for `n`, already with `{n}` (formatted in the language) and the
 * other values replaced: `{ one: '{n} item', other: '{n} items' }`.
 */
export function pluralize(language: Language, n: number, formas: Plural, values?: Record<string, string | number>): string {
  const shape = formas[regrasPlural(language).select(n) as keyof Plural] ?? formas.other;
  return interpolate(shape, { n: numberFormat(language).format(n), ...values });
}

/** The 7 weekdays, starting on Sunday, in the requested format (`short` = `dom.`/`Sun`). */
export function weekdayNames(language: Language, format: 'narrow' | 'short' | 'long' = 'short'): string[] {
  const f = dateFormat(language, { weekday: format });
  // 2023-01-01 was a Sunday
  return Array.from({ length: 7 }, (_, i) => f.format(new Date(2023, 0, 1 + i)));
}

/** The 12 months (`long` = janeiro/January). */
export function monthNames(language: Language, format: 'narrow' | 'short' | 'long' = 'long'): string[] {
  const f = dateFormat(language, { month: format });
  return Array.from({ length: 12 }, (_, i) => f.format(new Date(2023, i, 1)));
}
