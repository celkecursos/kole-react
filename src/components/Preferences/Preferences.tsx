import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { LanguageContext } from '../../i18n/context';
import { registerMessages, getMessages, type PartialMessages } from '../../i18n/messages';
import { DEFAULT_LANGUAGE, registerLanguage, type Language } from '../../i18n/languages';
import { ConfirmProvider } from '../Confirm/Confirm';
import { ToastProvider } from '../Toast/Toast';

/** `system` = follows the operating system's mode, even when it changes with the page open. */
export type Theme = 'light' | 'dark' | 'system';
export type Density = 'compact' | 'comfortable' | 'spacious';

const DENSITY_CLASS: Record<Density, string> = {
  compact: 'density-compact',
  comfortable: 'density-comfortable',
  spacious: 'density-cozy',
};

const THEME_ATTRIBUTE: Record<Theme, string> = { light: 'light', dark: 'dark', system: 'system' };

const DARK_QUERY = '(prefers-color-scheme: dark)';

/**
 * With no saved choice nor `defaultTheme`, follows the operating system. Before, the
 * system theme was read on the first visit and saved as light/dark, and the
 * app stopped following if the system changed later.
 */
const DEFAULT_THEME: Theme = 'system';

export interface Preferences {
  theme: Theme;
  /** The theme on screen: with `system`, the operating system's right now. */
  dark: boolean;
  density: Density;
  /** Language of the library's texts (default `en`). */
  language: Language;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
  setDensity: (d: Density) => void;
  /** Changes the language: every component switches right away, and the choice is remembered. */
  setLanguage: (i: Language) => void;
}

const Ctx = createContext<Preferences | null>(null);

const KEY = 'kl-preferences';
/** 0.x key: read (and converted) while the 1.0 one doesn't exist. */
const OLD_KEY = 'lp-preferencias';
/** 0.x values (`theme: 'dark'`, `density: 'compact'`) → 1.0. */
const OLD_VALUE: Record<string, string> = {
  claro: 'light', escuro: 'dark', sistema: 'system',
  compacta: 'compact', confortavel: 'comfortable', espacosa: 'spacious',
};

type Saved = Partial<{ theme: Theme; density: Density; language: Language }>;

/** What is saved, in the 1.0 format (accepts the 0.x one: `{ theme, density, language }` in pt). */
function read(): Saved {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY) ?? '{}') ?? {};
    const theme = raw.theme ?? raw.tema;
    const density = raw.density ?? raw.densidade;
    const language = raw.language ?? raw.idioma;
    const r: Saved = {};
    if (theme) r.theme = (OLD_VALUE[theme] ?? theme) as Theme;
    if (density) r.density = (OLD_VALUE[density] ?? density) as Density;
    if (language) r.language = language;
    return r;
  } catch {
    return {};
  }
}

function systemDark(): boolean {
  try {
    return window.matchMedia(DARK_QUERY).matches;
  } catch {
    return false;
  }
}

/** Follows the operating system's mode, only while the theme is `system`. */
function useSystemDark(active: boolean): boolean {
  const [dark, setDark] = useState(systemDark);
  useEffect(() => {
    if (!active) return undefined;
    let query: MediaQueryList;
    try {
      query = window.matchMedia(DARK_QUERY);
    } catch {
      return undefined;
    }
    setDark(query.matches);
    const onChange = (e: MediaQueryListEvent) => setDark(e.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, [active]);
  return dark;
}

/**
 * Script for the `<head>` that applies theme and density BEFORE the first paint.
 * Without it, `PreferencesProvider` only applies them on the first effect, and whoever saved
 * the dark theme sees the light page flash on open. Reads the same
 * `localStorage` key; pass the same `defaultTheme`/`defaultDensity` as the provider.
 *
 * SSR: `<script dangerouslySetInnerHTML={{ __html: initialThemeScript() }} />`.
 * Vite/static HTML: the README has the script ready to paste into index.html.
 */
export function initialThemeScript({
  defaultTheme,
  defaultDensity: defaultDensity = 'comfortable',
  defaultLanguage,
}: { defaultTheme?: Theme; defaultDensity?: Density; defaultLanguage?: Language } = {}): string {
  return (
    `(function(){var p={};try{p=JSON.parse(localStorage.getItem(${JSON.stringify(KEY)})||localStorage.getItem(${JSON.stringify(OLD_KEY)})||"{}")||{}}catch(e){}` +
    // accepts the 0.x format (`theme: 'dark'`, `density: 'compact'`)
    `var A=${JSON.stringify(OLD_VALUE)};` +
    `var t=p.theme||p.tema||${JSON.stringify(defaultTheme ?? DEFAULT_THEME)};t=A[t]||t;` +
    `var h=document.documentElement;h.setAttribute("data-theme",${JSON.stringify(THEME_ATTRIBUTE)}[t]||"light");` +
    // lang only changes when there's a saved language or `defaultLanguage`: otherwise the HTML's stays
    `var l=p.language||p.idioma||${JSON.stringify(defaultLanguage ?? '')};if(l)h.lang=l;` +
    `var e=p.density||p.densidade||${JSON.stringify(defaultDensity)};e=A[e]||e;` +
    `var d=${JSON.stringify(DENSITY_CLASS)}[e];if(d)h.classList.add(d)})();`
  );
}

export interface PreferencesProviderProps {
  children: ReactNode;
  /** Theme until the person picks another. Default: `system`. */
  defaultTheme?: Theme;
  defaultDensity?: Density;
  /**
   * Language until the person picks another (e.g.: the server's `users.locale`). Default: `en`; for
   * Portuguese, `defaultLanguage="pt-BR"`. The browser isn't consulted.
   */
  defaultLanguage?: Language;
  /**
   * Called on mount and on every language change: the place to sync the system's i18n (e.g.
   * `i18n.changeLanguage`) and save the choice on the server.
   */
  onLanguageChange?: (language: Language) => void;
  /**
   * Texts per language, on top of the library's: replaces a text (`{ 'pt-BR': { table: { label: 'Lista' } }
   * }`) or adds a language (`{ fr: { … } }`; whatever is missing comes out in English).
   */
  messages?: Partial<Record<Language, PartialMessages>>;
}

/**
 * Theme (light/dark/system) and density, remembered in the browser. Applies
 * `data-theme` (`light`/`dark`/`system`) on <html> and the density class on
 * <body>. To avoid a flash on open, also use `initialThemeScript` in the <head>.
 */
export function PreferencesProvider({ children, defaultTheme, defaultDensity: defaultDensity = 'comfortable', defaultLanguage, onLanguageChange, messages }: PreferencesProviderProps) {
  const [theme, setTheme] = useState<Theme>(() => read().theme ?? defaultTheme ?? DEFAULT_THEME);
  const [density, setDensity] = useState<Density>(() => read().density ?? defaultDensity);
  // `escolhido`: the language came from a choice (saved or just now). Only that one is stored,
  // so the server's `defaultLanguage` keeps applying while the person doesn't switch.
  const [{ language, chosen }, setLanguage] = useState<{ language: Language; chosen: boolean }>(() => {
    const saved = read().language;
    return { language: saved ?? defaultLanguage ?? DEFAULT_LANGUAGE, chosen: !!saved };
  });
  const explicit = chosen || !!defaultLanguage;
  const applyLanguage = useCallback((i: Language) => setLanguage({ language: i, chosen: true }), []);
  const notify = useRef(onLanguageChange);
  notify.current = onLanguageChange;
  const prefersDark = useSystemDark(theme === 'system');
  const dark = theme === 'dark' || (theme === 'system' && prefersDark);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', THEME_ATTRIBUTE[theme] ?? 'light');
  }, [theme]);

  useEffect(() => {
    const body = document.body;
    Object.values(DENSITY_CLASS).forEach((c) => body.classList.remove(c));
    body.classList.add(DENSITY_CLASS[density]);
  }, [density]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(chosen ? { theme, density, language } : { theme, density }));
      localStorage.removeItem(OLD_KEY);
    } catch {
      /* navegação privada: segue sem lembrar */
    }
  }, [theme, density, language, chosen]);

  // with no saved language nor `defaultLanguage`, the system HTML's `lang` stays as it is
  useEffect(() => {
    if (explicit) document.documentElement.lang = language;
  }, [language, explicit]);

  useEffect(() => {
    notify.current?.(language);
  }, [language]);

  registerMessages(messages);
  registerLanguage(language);
  const languageValue = useMemo(() => ({ language, messages: getMessages(language) }), [language, messages]);

  // toggles what's on screen: on `system`, leaves it for the opposite of the current one
  const toggleTheme = useCallback(() => setTheme(dark ? 'light' : 'dark'), [dark]);

  const value = useMemo<Preferences>(
    () => ({
      theme,
      dark,
      density,
      language,
      setTheme,
      toggleTheme,
      setDensity,
      setLanguage: applyLanguage,
    }),
    [theme, dark, density, language, toggleTheme, applyLanguage],
  );

  return (
    <Ctx.Provider value={value}>
      <LanguageContext.Provider value={languageValue}>{children}</LanguageContext.Provider>
    </Ctx.Provider>
  );
}

export function usePreferences(): Preferences {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('usePreferencias precisa de <ProvedorPreferencias> (ou <ProvedorUi>) acima na árvore.');
  return ctx;
}

/** Everything the library needs at the app root: preferences, toasts and confirmation. */
export function UiProvider({ children, ...prefs }: PreferencesProviderProps) {
  return (
    <PreferencesProvider {...prefs}>
      <ToastProvider>
        <ConfirmProvider>{children}</ConfirmProvider>
      </ToastProvider>
    </PreferencesProvider>
  );
}

/** Same as `usePreferences`, but returns `null` outside the provider. */
export function useOptionalPreferences(): Preferences | null {
  return useContext(Ctx);
}
