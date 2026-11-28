import { createContext, useContext } from 'react';
import { messagesEn } from './en';
import { DEFAULT_LANGUAGE, type Language } from './languages';
import type { Messages } from './pt-BR';

interface ValorIdioma {
  language: Language;
  messages: Messages;
}

export const ContextoIdioma = createContext<ValorIdioma>({ language: DEFAULT_LANGUAGE, messages: messagesEn });

/**
 * O dicionário do idioma ativo. Fora de um `PreferencesProvider` (ou
 * `UiProvider`), devolve o inglês: os componentes funcionam sozinhos.
 */
export function useMessages(): Messages {
  return useContext(ContextoIdioma).messages;
}

/** O idioma ativo (`en` fora do provedor): para formatar datas e números. */
export function useLanguage(): Language {
  return useContext(ContextoIdioma).language;
}
