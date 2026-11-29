/**
 * Translation of the demo texts, without React (also works in Node). Interpolation
 * and plurals are the library's (`interpolate`/`pluralize`).
 */
import { interpolate, pluralize, type Language, type Plural } from '../../src/i18n/languages';
import { demoTextsEn } from './en';
import { demoTextsEs } from './es';
import { demoTextsPtBR } from './pt-BR';
import type { PluralKey, TextKey, PartialDemoTexts } from './types';

type Values = Record<string, string | number>;

const DICTIONARIES: Record<string, PartialDemoTexts | undefined> = { en: demoTextsEn, es: demoTextsEs };

function obter(dic: unknown, key: string): unknown {
  let v = dic;
  for (const share of key.split('.')) {
    if (!v || typeof v !== 'object') return undefined;
    v = (v as Record<string, unknown>)[share];
  }
  return v;
}

/** The key's value in the language; whatever's missing (or a language without a dictionary) comes from pt-BR. */
function lookup(language: Language, key: string): unknown {
  return obter(DICTIONARIES[language], key) ?? obter(demoTextsPtBR, key);
}

/** Demo text in the language, with `{valor}` replaced. */
export function translate(language: Language, key: TextKey, values?: Values): string {
  const v = lookup(language, key);
  return typeof v === 'string' ? interpolate(v, values) : key;
}

/** Demo plural in the language, with `{n}` formatted in the language. */
export function translatePlural(language: Language, key: PluralKey, n: number, values?: Values): string {
  const v = lookup(language, key);
  return v && typeof v === 'object' ? pluralize(language, n, v as Plural, values) : key;
}
