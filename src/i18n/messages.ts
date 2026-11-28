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

const ehObjeto = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** `sobre` on top of `base`, key by key (two levels: component › text). */
function mesclar(base: Messages, sobre?: PartialMessages): Messages {
  if (!sobre) return base;
  const r: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(sobre)) {
    if (v === undefined) continue;
    const atual = r[k];
    r[k] = ehObjeto(atual) && ehObjeto(v) ? { ...atual, ...v } : v;
  }
  return r as Messages;
}

// the system's texts (`PreferencesProvider`'s `messages` prop), for the utilities
let extrasAtivos: Partial<Record<Language, PartialMessages>> | undefined;
const cache = new Map<Language, Messages>();

/** Internal: `PreferencesProvider` records here the texts the system passed. */
export function registrarTextos(extras?: Partial<Record<Language, PartialMessages>>): void {
  if (extras === extrasAtivos) return;
  extrasAtivos = extras;
  cache.clear();
}

/**
 * A language's dictionary (default: the app's active language). The built-in ones
 * (pt-BR, en, es) come complete; in a language the system added, whatever's
 * missing comes out in English. Last, the system's texts.
 */
export function getMessages(idioma: Language = activeLanguage()): Messages {
  let t = cache.get(idioma);
  if (!t) {
    const pronto = (DICTIONARIES as Record<string, Messages | undefined>)[idioma];
    t = mesclar(pronto ? mesclar(messagesPtBR, pronto as PartialMessages) : mesclar(messagesPtBR, messagesEn as PartialMessages), extrasAtivos?.[idioma]);
    cache.set(idioma, t);
  }
  return t;
}
