import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ContextoIdioma } from '../../i18n/context';
import { registrarTextos, getMessages, type PartialMessages } from '../../i18n/messages';
import { DEFAULT_LANGUAGE, registrarIdioma, type Language } from '../../i18n/languages';
import { ConfirmProvider } from '../Confirm/Confirm';
import { ToastProvider } from '../Toast/Toast';

/** `system` = follows the operating system's mode, even when it changes with the page open. */
export type Theme = 'light' | 'dark' | 'system';
export type Density = 'compact' | 'comfortable' | 'spacious';

const CLASSE_DENSIDADE: Record<Density, string> = {
  compact: 'density-compact',
  comfortable: 'density-comfortable',
  spacious: 'density-cozy',
};

const ATRIBUTO_TEMA: Record<Theme, string> = { light: 'light', dark: 'dark', system: 'system' };

const CONSULTA_ESCURO = '(prefers-color-scheme: dark)';

/**
 * With no saved choice nor `defaultTheme`, follows the operating system. Before, the
 * system theme was read on the first visit and saved as light/dark, and the
 * app stopped following if the system changed later.
 */
const TEMA_PADRAO: Theme = 'system';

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

const CHAVE = 'kl-preferences';
/** 0.x key: read (and converted) while the 1.0 one doesn't exist. */
const CHAVE_ANTIGA = 'lp-preferencias';
/** 0.x values (`theme: 'dark'`, `density: 'compact'`) → 1.0. */
const VALOR_ANTIGO: Record<string, string> = {
  claro: 'light', escuro: 'dark', sistema: 'system',
  compacta: 'compact', confortavel: 'comfortable', espacosa: 'spacious',
};

type Salvo = Partial<{ theme: Theme; density: Density; language: Language }>;

/** What is saved, in the 1.0 format (accepts the 0.x one: `{ theme, density, language }` in pt). */
function ler(): Salvo {
  try {
    const bruto = JSON.parse(localStorage.getItem(CHAVE) ?? localStorage.getItem(CHAVE_ANTIGA) ?? '{}') ?? {};
    const tema = bruto.theme ?? bruto.tema;
    const densidade = bruto.density ?? bruto.densidade;
    const idioma = bruto.language ?? bruto.idioma;
    const r: Salvo = {};
    if (tema) r.theme = (VALOR_ANTIGO[tema] ?? tema) as Theme;
    if (densidade) r.density = (VALOR_ANTIGO[densidade] ?? densidade) as Density;
    if (idioma) r.language = idioma;
    return r;
  } catch {
    return {};
  }
}

function sistemaEscuro(): boolean {
  try {
    return window.matchMedia(CONSULTA_ESCURO).matches;
  } catch {
    return false;
  }
}

/** Follows the operating system's mode, only while the theme is `system`. */
function useSistemaEscuro(ativo: boolean): boolean {
  const [escuro, setEscuro] = useState(sistemaEscuro);
  useEffect(() => {
    if (!ativo) return undefined;
    let consulta: MediaQueryList;
    try {
      consulta = window.matchMedia(CONSULTA_ESCURO);
    } catch {
      return undefined;
    }
    setEscuro(consulta.matches);
    const aoMudar = (e: MediaQueryListEvent) => setEscuro(e.matches);
    consulta.addEventListener('change', aoMudar);
    return () => consulta.removeEventListener('change', aoMudar);
  }, [ativo]);
  return escuro;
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
  defaultTheme: temaInicial,
  defaultDensity: densidadeInicial = 'comfortable',
  defaultLanguage: idiomaInicial,
}: { defaultTheme?: Theme; defaultDensity?: Density; defaultLanguage?: Language } = {}): string {
  return (
    `(function(){var p={};try{p=JSON.parse(localStorage.getItem(${JSON.stringify(CHAVE)})||localStorage.getItem(${JSON.stringify(CHAVE_ANTIGA)})||"{}")||{}}catch(e){}` +
    // accepts the 0.x format (`theme: 'dark'`, `density: 'compact'`)
    `var A=${JSON.stringify(VALOR_ANTIGO)};` +
    `var t=p.theme||p.tema||${JSON.stringify(temaInicial ?? TEMA_PADRAO)};t=A[t]||t;` +
    `var h=document.documentElement;h.setAttribute("data-theme",${JSON.stringify(ATRIBUTO_TEMA)}[t]||"light");` +
    // lang only changes when there's a saved language or `defaultLanguage`: otherwise the HTML's stays
    `var l=p.language||p.idioma||${JSON.stringify(idiomaInicial ?? '')};if(l)h.lang=l;` +
    `var e=p.density||p.densidade||${JSON.stringify(densidadeInicial)};e=A[e]||e;` +
    `var d=${JSON.stringify(CLASSE_DENSIDADE)}[e];if(d)h.classList.add(d)})();`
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
  onLanguageChange?: (idioma: Language) => void;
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
export function PreferencesProvider({ children, defaultTheme: temaInicial, defaultDensity: densidadeInicial = 'comfortable', defaultLanguage: idiomaInicial, onLanguageChange: aoMudarIdioma, messages: textos }: PreferencesProviderProps) {
  const [tema, setTema] = useState<Theme>(() => ler().theme ?? temaInicial ?? TEMA_PADRAO);
  const [densidade, setDensidade] = useState<Density>(() => ler().density ?? densidadeInicial);
  // `escolhido`: the language came from a choice (saved or just now). Only that one is stored,
  // so the server's `defaultLanguage` keeps applying while the person doesn't switch.
  const [{ language: idioma, escolhido }, setIdioma] = useState<{ language: Language; escolhido: boolean }>(() => {
    const salvo = ler().language;
    return { language: salvo ?? idiomaInicial ?? DEFAULT_LANGUAGE, escolhido: !!salvo };
  });
  const explicito = escolhido || !!idiomaInicial;
  const definirIdioma = useCallback((i: Language) => setIdioma({ language: i, escolhido: true }), []);
  const avisar = useRef(aoMudarIdioma);
  avisar.current = aoMudarIdioma;
  const escuroDoSistema = useSistemaEscuro(tema === 'system');
  const escuro = tema === 'dark' || (tema === 'system' && escuroDoSistema);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', ATRIBUTO_TEMA[tema] ?? 'light');
  }, [tema]);

  useEffect(() => {
    const body = document.body;
    Object.values(CLASSE_DENSIDADE).forEach((c) => body.classList.remove(c));
    body.classList.add(CLASSE_DENSIDADE[densidade]);
  }, [densidade]);

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(escolhido ? { theme: tema, density: densidade, language: idioma } : { theme: tema, density: densidade }));
      localStorage.removeItem(CHAVE_ANTIGA);
    } catch {
      /* navegação privada: segue sem lembrar */
    }
  }, [tema, densidade, idioma, escolhido]);

  // with no saved language nor `defaultLanguage`, the system HTML's `lang` stays as it is
  useEffect(() => {
    if (explicito) document.documentElement.lang = idioma;
  }, [idioma, explicito]);

  useEffect(() => {
    avisar.current?.(idioma);
  }, [idioma]);

  registrarTextos(textos);
  registrarIdioma(idioma);
  const valorIdioma = useMemo(() => ({ language: idioma, messages: getMessages(idioma) }), [idioma, textos]);

  // toggles what's on screen: on `system`, leaves it for the opposite of the current one
  const alternarTema = useCallback(() => setTema(escuro ? 'light' : 'dark'), [escuro]);

  const valor = useMemo<Preferences>(
    () => ({
      theme: tema,
      dark: escuro,
      density: densidade,
      language: idioma,
      setTheme: setTema,
      toggleTheme: alternarTema,
      setDensity: setDensidade,
      setLanguage: definirIdioma,
    }),
    [tema, escuro, densidade, idioma, alternarTema, definirIdioma],
  );

  return (
    <Ctx.Provider value={valor}>
      <ContextoIdioma.Provider value={valorIdioma}>{children}</ContextoIdioma.Provider>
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
