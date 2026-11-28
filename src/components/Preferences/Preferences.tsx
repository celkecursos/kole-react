import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ContextoIdioma } from '../../i18n/context';
import { registrarTextos, getMessages, type PartialMessages } from '../../i18n/messages';
import { DEFAULT_LANGUAGE, registrarIdioma, type Language } from '../../i18n/languages';
import { ConfirmProvider } from '../Confirm/Confirm';
import { ToastProvider } from '../Toast/Toast';

/** `system` = segue o modo do sistema operacional, inclusive quando ele muda com a página aberta. */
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
 * Sem escolha salva nem `defaultTheme`, segue o sistema operacional. Antes, o
 * tema do sistema era lido na primeira visita e salvo como claro/escuro, e o
 * app parava de acompanhar se o sistema mudasse depois.
 */
const TEMA_PADRAO: Theme = 'system';

export interface Preferences {
  theme: Theme;
  /** O tema que está na tela: com `system`, o do sistema operacional agora. */
  dark: boolean;
  density: Density;
  /** Idioma dos textos da biblioteca (padrão `en`). */
  language: Language;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
  setDensity: (d: Density) => void;
  /** Troca o idioma: todos os componentes mudam na hora, e a escolha fica lembrada. */
  setLanguage: (i: Language) => void;
}

const Ctx = createContext<Preferences | null>(null);

const CHAVE = 'kl-preferences';
/** Chave da 0.x: lida (e convertida) enquanto a da 1.0 não existe. */
const CHAVE_ANTIGA = 'lp-preferencias';
/** Valores da 0.x (`theme: 'dark'`, `density: 'compact'`) → 1.0. */
const VALOR_ANTIGO: Record<string, string> = {
  claro: 'light', escuro: 'dark', sistema: 'system',
  compacta: 'compact', confortavel: 'comfortable', espacosa: 'spacious',
};

type Salvo = Partial<{ theme: Theme; density: Density; language: Language }>;

/** O que está salvo, no formato da 1.0 (aceita o da 0.x: `{ theme, density, language }` em pt). */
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

/** Acompanha o modo do sistema operacional, só enquanto o tema é `system`. */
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
 * Script para o `<head>` que aplica tema e densidade ANTES da primeira pintura.
 * Sem ele, o `PreferencesProvider` só aplica no primeiro efeito, e quem salvou
 * o tema escuro vê a página clara piscar ao abrir. Lê a mesma chave do
 * `localStorage`; passe o mesmo `defaultTheme`/`defaultDensity` do provedor.
 *
 * SSR: `<script dangerouslySetInnerHTML={{ __html: initialThemeScript() }} />`.
 * Vite/HTML estático: o README traz o script pronto para colar no index.html.
 */
export function initialThemeScript({
  defaultTheme: temaInicial,
  defaultDensity: densidadeInicial = 'comfortable',
  defaultLanguage: idiomaInicial,
}: { defaultTheme?: Theme; defaultDensity?: Density; defaultLanguage?: Language } = {}): string {
  return (
    `(function(){var p={};try{p=JSON.parse(localStorage.getItem(${JSON.stringify(CHAVE)})||localStorage.getItem(${JSON.stringify(CHAVE_ANTIGA)})||"{}")||{}}catch(e){}` +
    // aceita o formato da 0.x (`theme: 'dark'`, `density: 'compact'`)
    `var A=${JSON.stringify(VALOR_ANTIGO)};` +
    `var t=p.theme||p.tema||${JSON.stringify(temaInicial ?? TEMA_PADRAO)};t=A[t]||t;` +
    `var h=document.documentElement;h.setAttribute("data-theme",${JSON.stringify(ATRIBUTO_TEMA)}[t]||"light");` +
    // o lang só muda quando há idioma salvo ou `defaultLanguage`: sem isso, fica o do HTML
    `var l=p.language||p.idioma||${JSON.stringify(idiomaInicial ?? '')};if(l)h.lang=l;` +
    `var e=p.density||p.densidade||${JSON.stringify(densidadeInicial)};e=A[e]||e;` +
    `var d=${JSON.stringify(CLASSE_DENSIDADE)}[e];if(d)h.classList.add(d)})();`
  );
}

export interface PreferencesProviderProps {
  children: ReactNode;
  /** Tema enquanto a pessoa não escolhe outro. Padrão: `system`. */
  defaultTheme?: Theme;
  defaultDensity?: Density;
  /**
   * Idioma enquanto a pessoa não escolhe outro (ex.: o `users.locale` do
   * servidor). Padrão: `en`; para português, `defaultLanguage="pt-BR"`. O
   * navegador não é consultado.
   */
  defaultLanguage?: Language;
  /**
   * Chamado ao montar e a cada troca de idioma: o lugar de sincronizar o i18n
   * do sistema (ex.: `i18n.changeLanguage`) e de gravar a escolha no servidor.
   */
  onLanguageChange?: (idioma: Language) => void;
  /**
   * Textos por idioma, por cima dos da biblioteca: troca um texto
   * (`{ 'pt-BR': { table: { label: 'Lista' } } }`) ou acrescenta um idioma
   * (`{ fr: { … } }`; o que faltar sai em inglês).
   */
  messages?: Partial<Record<Language, PartialMessages>>;
}

/**
 * Tema (claro/escuro/sistema) e densidade, lembrados no navegador. Aplica
 * `date-theme` (`light`/`dark`/`system`) no <html> e a classe de densidade no
 * <body>. Para não piscar ao abrir, use também o `initialThemeScript` no <head>.
 */
export function PreferencesProvider({ children, defaultTheme: temaInicial, defaultDensity: densidadeInicial = 'comfortable', defaultLanguage: idiomaInicial, onLanguageChange: aoMudarIdioma, messages: textos }: PreferencesProviderProps) {
  const [tema, setTema] = useState<Theme>(() => ler().theme ?? temaInicial ?? TEMA_PADRAO);
  const [densidade, setDensidade] = useState<Density>(() => ler().density ?? densidadeInicial);
  // `escolhido`: o idioma veio de uma escolha (salva ou agora). Só ele é gravado,
  // para o `defaultLanguage` do servidor continuar valendo enquanto a pessoa não troca.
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

  // sem idioma salvo nem `defaultLanguage`, o `lang` do HTML do sistema fica como está
  useEffect(() => {
    if (explicito) document.documentElement.lang = idioma;
  }, [idioma, explicito]);

  useEffect(() => {
    avisar.current?.(idioma);
  }, [idioma]);

  registrarTextos(textos);
  registrarIdioma(idioma);
  const valorIdioma = useMemo(() => ({ language: idioma, messages: getMessages(idioma) }), [idioma, textos]);

  // alterna o que está na tela: no `system`, sai dele para o oposto do atual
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

/** Tudo que a biblioteca precisa na raiz do app: preferências, toasts e confirmação. */
export function UiProvider({ children, ...prefs }: PreferencesProviderProps) {
  return (
    <PreferencesProvider {...prefs}>
      <ToastProvider>
        <ConfirmProvider>{children}</ConfirmProvider>
      </ToastProvider>
    </PreferencesProvider>
  );
}

/** Igual a `usePreferences`, mas devolve `null` fora do provedor. */
export function useOptionalPreferences(): Preferences | null {
  return useContext(Ctx);
}
