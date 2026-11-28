/**
 * Idiomas da biblioteca e as peças sem React do multi-idioma: interpolação,
 * plural e formatadores `Intl` com cache por idioma.
 */

/** Idiomas com dicionário pronto na biblioteca. */
export type BuiltinLanguage = 'pt-BR' | 'en' | 'es';

/**
 * Idioma ativo. Além dos três prontos, o sistema pode acrescentar outro (ex.:
 * `'fr'`) passando os textos dele em `messages` do `PreferencesProvider`; o que
 * faltar sai em inglês.
 */
export type Language = BuiltinLanguage | (string & {});

export const BUILTIN_LANGUAGES: readonly BuiltinLanguage[] = ['pt-BR', 'en', 'es'];

/**
 * Idioma da biblioteca quando o sistema não escolhe outro: o padrão do
 * `defaultLanguage`, dos componentes fora do provedor e dos utilitários.
 */
export const DEFAULT_LANGUAGE: BuiltinLanguage = 'en';

let idiomaAtual: Language = DEFAULT_LANGUAGE;

/**
 * O idioma ativo do app: o do `PreferencesProvider` (ou `UiProvider`) e,
 * fora dele, `en`. É o padrão dos utilitários (`formatCurrency`,
 * `relativeTime`, `validate`…) quando o `language` não é passado.
 */
export function activeLanguage(): Language {
  return idiomaAtual;
}

/** Interno: o `PreferencesProvider` registra aqui o idioma ativo. */
export function registrarIdioma(idioma: Language): void {
  idiomaAtual = idioma;
}

/** Formas do plural (categorias do `Intl.PluralRules`); `other` é obrigatória e serve de reserva. */
export interface Plural {
  zero?: string;
  one?: string;
  two?: string;
  few?: string;
  many?: string;
  other: string;
}

/** Locale do `Intl` para o idioma (`en` → `en-US`, `es` → `es-ES`; os outros, como vierem). */
export function localeOf(idioma: Language): string {
  return idioma === 'en' ? 'en-US' : idioma === 'es' ? 'es-ES' : idioma;
}

/** `'Página {atual} from {total}'` + `{ atual: 2, total: 9 }` → `'Página 2 from 9'`. Chave sem valor fica como está. */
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

/** `Intl.NumberFormat` do idioma, criado uma vez por combinação de opções. */
export function numberFormat(idioma: Language, opcoes?: Intl.NumberFormatOptions): Intl.NumberFormat {
  return emCache(`n|${idioma}|${JSON.stringify(opcoes ?? {})}`, () => new Intl.NumberFormat(localeOf(idioma), opcoes));
}

/** `Intl.DateTimeFormat` do idioma, criado uma vez por combinação de opções. */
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
 * A forma certa do plural para `n`, já com `{n}` (formatado no idioma) e os
 * outros valores trocados: `{ one: '{n} item', other: '{n} items' }`.
 */
export function pluralize(idioma: Language, n: number, formas: Plural, valores?: Record<string, string | number>): string {
  const forma = formas[regrasPlural(idioma).select(n) as keyof Plural] ?? formas.other;
  return interpolate(forma, { n: numberFormat(idioma).format(n), ...valores });
}

/** Os 7 dias da semana, começando no domingo, no formato pedido (`short` = `dom.`/`Sun`). */
export function weekdayNames(idioma: Language, formato: 'narrow' | 'short' | 'long' = 'short'): string[] {
  const f = dateFormat(idioma, { weekday: formato });
  // 2023-01-01 foi um domingo
  return Array.from({ length: 7 }, (_, i) => f.format(new Date(2023, 0, 1 + i)));
}

/** Os 12 meses (`long` = janeiro/January). */
export function monthNames(idioma: Language, formato: 'narrow' | 'short' | 'long' = 'long'): string[] {
  const f = dateFormat(idioma, { month: formato });
  return Array.from({ length: 12 }, (_, i) => f.format(new Date(2023, i, 1)));
}
