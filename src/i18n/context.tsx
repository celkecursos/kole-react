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
 * The active language's dictionary. Outside a `PreferencesProvider` (or
 * `UiProvider`), returns English: components work on their own.
 */
export function useMessages(): Messages {
  return useContext(ContextoIdioma).messages;
}

/** The active language (`en` outside the provider): for formatting dates and numbers. */
export function useLanguage(): Language {
  return useContext(ContextoIdioma).language;
}
