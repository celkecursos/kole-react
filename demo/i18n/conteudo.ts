/**
 * Demo sample data (customers, products, tasks, transactions…): the
 * translation comes from the pt-BR text itself, in a table per language
 * (`en/conteudo.ts`, `es/conteudo.ts`). The data stays written in pt-BR,
 * with the usual types; the page translates at display time, with `useT()`'s
 * `tc`. Text that isn't in the table (a proper name, what the person
 * typed) comes out as is.
 */
import type { Language } from '../../src/i18n/languages';
import { conteudoEn } from './en/conteudo';
import { conteudoEs } from './es/conteudo';

const TABELAS: Record<string, Record<string, string> | undefined> = { en: conteudoEn, es: conteudoEs };

/**
 * The sample text in the language. The type doesn't change (works for literals and
 * unions); what isn't text (number, React element) comes out as is.
 */
export function traduzirConteudo<T>(idioma: Language, texto: T): T {
  if (typeof texto !== 'string' || !texto) return texto;
  return (TABELAS[idioma]?.[texto] ?? texto) as T;
}
