/**
 * Demo sample data (customers, products, tasks, transactions…): the
 * translation comes from the pt-BR text itself, in a table per language
 * (`en/conteudo.ts`, `es/conteudo.ts`). The data stays written in pt-BR,
 * with the usual types; the page translates at display time, with `useT()`'s
 * `tc`. Text that isn't in the table (a proper name, what the person
 * typed) comes out as is.
 */
import type { Language } from '../../src/i18n/languages';
import { enContent } from './en/content';
import { esContent } from './es/content';

const TABLES: Record<string, Record<string, string> | undefined> = { en: enContent, es: esContent };

/**
 * The sample text in the language. The type doesn't change (works for literals and
 * unions); what isn't text (number, React element) comes out as is.
 */
export function translateContent<T>(language: Language, text: T): T {
  if (typeof text !== 'string' || !text) return text;
  return (TABLES[language]?.[text] ?? text) as T;
}
