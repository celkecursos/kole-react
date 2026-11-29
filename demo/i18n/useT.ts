import { useMemo } from 'react';
import { useLanguage } from '../../src/i18n/context';
import type { Language } from '../../src/i18n/languages';
import { translateContent } from './content';
import { translate, translatePlural } from './translate';
import type { PluralKey, TextKey } from './types';

type Values = Record<string, string | number>;

export interface DemoTranslator {
  /** The active language (the same as the library's `useLanguage()`). */
  language: Language;
  /** `t('docs.installation.title')`, `t('key', { name: 'Ana' })` for `{name}`. */
  t: (key: TextKey, values?: Values) => string;
  /** `tp('docs.index.texts.summary', 12)` → `12 páginas, cada uma…`. */
  tp: (key: PluralKey, n: number, values?: Values) => string;
  /** Sample data by its pt-BR text: `tc(cliente.nome)`, `tc('Arroz tipo 1 — 5 kg')` (see conteudo.ts). */
  tc: <T>(text: T) => T;
}

/**
 * Demo texts in the topbar picker's language. Follows the library's
 * `useLanguage()`: switching the language re-renders whoever uses the hook, without reloading.
 */
export function useT(): DemoTranslator {
  const language = useLanguage();
  return useMemo(
    () => ({
      language,
      t: (key, values) => translate(language, key, values),
      tp: (key, n, values) => translatePlural(language, key, n, values),
      tc: (text) => translateContent(language, text),
    }),
    [language],
  );
}
