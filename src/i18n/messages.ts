/**
 * Dicionários sem React: a mescla base › idioma › textos do sistema, que os
 * utilitários (`validate`, `dueStatus`…) também usam.
 */
import { messagesEn } from './en';
import { messagesEs } from './es';
import { activeLanguage, type Language } from './languages';
import { messagesPtBR, type Messages } from './pt-BR';

/** Qualquer parte dos textos: cada componente e cada texto dele ficam opcionais. */
export type PartialMessages = {
  [K in keyof Messages]?: Messages[K] extends object ? { [J in keyof Messages[K]]?: Messages[K][J] } : Messages[K];
};

/** Os dicionários que vêm com a biblioteca. */
export const DICTIONARIES: Record<'pt-BR' | 'en' | 'es', Messages> = { 'pt-BR': messagesPtBR, en: messagesEn, es: messagesEs };

const ehObjeto = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** `sobre` em cima de `base`, chave a chave (dois níveis: componente › texto). */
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

// os textos do sistema (prop `messages` do ProvedorPreferencias), para os utilitários
let extrasAtivos: Partial<Record<Language, PartialMessages>> | undefined;
const cache = new Map<Language, Messages>();

/** Interno: o `PreferencesProvider` registra aqui os textos que o sistema passou. */
export function registrarTextos(extras?: Partial<Record<Language, PartialMessages>>): void {
  if (extras === extrasAtivos) return;
  extrasAtivos = extras;
  cache.clear();
}

/**
 * O dicionário de um idioma (padrão: o idioma ativo do app). Os prontos
 * (pt-BR, en, es) vêm completos; num idioma que o sistema acrescentou, o que
 * faltar sai em inglês. Por último, os textos do sistema.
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
