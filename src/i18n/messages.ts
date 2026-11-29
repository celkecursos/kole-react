/**
 * React-free dictionaries: the base › language › system texts merge, which the
 * utilities (`validate`, `dueStatus`…) also use.
 */
import { messagesEn } from './en';
import { messagesEs } from './es';
import { activeLanguage, type Language } from './languages';
import { messagesPtBR, type Messages } from './pt-BR';

/** Any part of the texts: each component and each of its texts are optional. */
export type PartialMessages = {
  [K in keyof Messages]?: Messages[K] extends object ? { [J in keyof Messages[K]]?: Messages[K][J] } : Messages[K];
};

/** The dictionaries that ship with the library. */
export const DICTIONARIES: Record<'pt-BR' | 'en' | 'es', Messages> = { 'pt-BR': messagesPtBR, en: messagesEn, es: messagesEs };

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** `sobre` on top of `base`, key by key (two levels: component › text). */
function merge(base: Messages, over?: PartialMessages): Messages {
  if (!over) return base;
  const r: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(over)) {
    if (v === undefined) continue;
    const current = r[k];
    r[k] = isObject(current) && isObject(v) ? { ...current, ...v } : v;
  }
  return r as Messages;
}

// the system's texts (`PreferencesProvider`'s `messages` prop), for the utilities
let extrasAtivos: Partial<Record<Language, PartialMessages>> | undefined;
const cache = new Map<Language, Messages>();

/** Internal: `PreferencesProvider` records here the texts the system passed. */
export function registerMessages(extras?: Partial<Record<Language, PartialMessages>>): void {
  if (extras === extrasAtivos) return;
  extrasAtivos = extras;
  cache.clear();
}

/**
 * A language's dictionary (default: the app's active language). The built-in ones
 * (pt-BR, en, es) come complete; in a language the system added, whatever's
 * missing comes out in English. Last, the system's texts.
 */
export function getMessages(language: Language = activeLanguage()): Messages {
  let t = cache.get(language);
  if (!t) {
    const pronto = (DICTIONARIES as Record<string, Messages | undefined>)[language];
    t = merge(pronto ? merge(messagesPtBR, pronto as PartialMessages) : merge(messagesPtBR, messagesEn as PartialMessages), extrasAtivos?.[language]);
    cache.set(language, t);
  }
  return t;
}
