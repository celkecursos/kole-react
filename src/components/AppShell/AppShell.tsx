import {
  Fragment,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import { useCliqueFora } from '../../utils/useClickOutside';
import { Avatar } from '../Avatar/Avatar';
import { LanguagePicker } from '../LanguagePicker/LanguagePicker';
import { CommandSearch, type SearchItem } from '../CommandSearch/CommandSearch';
import { Tooltip } from '../Tooltip/Tooltip';
import { ProvedorTrilha, menuPath, type BreadcrumbItem, type BreadcrumbStyle } from '../Breadcrumb/Breadcrumb';
import { useOptionalPreferences, type Density } from '../Preferences/Preferences';
import './AppShell.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { type Language, interpolate, pluralize } from '../../i18n/languages';

export interface NavItem {
  label: string;
  icon?: IconProp;
  /** Leaf: destination. Group: omit it and use `children`. */
  route?: string;
  children?: NavItem[];
  disabled?: boolean;
  /**
   * Page outside SPA navigation (e.g. a Blade screen in an Inertia app): the link becomes a plain `<a>`,
   * without `renderLink` or `onNavigate`, and opens with a full reload.
   */
  reload?: boolean;
}

export interface NavSection {
  /** Group label (uppercase line). */
  label?: string;
  items: NavItem[];
}

export interface Brand {
  name: string;
  subtitle?: string;
  /** Logo image URL (without it, shows a shield). */
  logo?: string;
  href?: string;
  /** The brand's `href` opens with a full reload (see `NavItem.reload`). */
  reload?: boolean;
}

export interface ShellUser {
  name: string;
  role?: string;
  photo?: string;
  initials?: string;
}

export interface MenuItem {
  id: string;
  label: string;
  icon?: string;
  destructive?: boolean;
  dividerBefore?: boolean;
}

export interface Notification {
  id: string;
  title: string;
  description?: string;
  time?: string;
  icon?: string;
  unread?: boolean;
}

/** Props passed to `renderLink` (to use your router's <Link>). */
export interface LinkProps {
  href: string;
  className: string;
  children: ReactNode;
  onClick: (e: MouseEvent<HTMLAnchorElement>) => void;
  'aria-current'?: 'page';
  'aria-disabled'?: boolean;
}

export interface AppShellProps {
  brand: Brand;
  nav: NavSection[];
  /** Current route — marks the active item (e.g. `location.pathname`). */
  currentRoute?: string;
  /** SPA navigation: receives the route and avoids the reload. */
  onNavigate?: (rota: string) => void;
  /** Renders the links with your router's component. */
  renderLink?: (props: LinkProps, item: NavItem) => ReactNode;
  user?: ShellUser;
  userMenu?: MenuItem[];
  onUserMenuSelect?: (id: string) => void;
  /** List of notifications. Without the prop, the bell doesn't show. */
  notifications?: Notification[];
  onNotificationSelect?: (id: string) => void;
  /** Developer tools menu (don't pass it in production). */
  devMenu?: MenuItem[];
  onDevMenuSelect?: (id: string) => void;
  /** Environment strip at the top of the sidebar (Staging, Training…). */
  environment?: {
    label: string;
    severity?: 'warning' | 'danger' | 'info' | 'neutral';
    /** Short text for the collapsed sidebar (default: first 3 letters, e.g. "HOM"). */
    initials?: string;
  };
  version?: string;
  /**
   * How the menu groups open with the sidebar expanded: `below` (default, accordion inside the sidebar) or
   * `aside` (side panel). With the sidebar collapsed, it always opens the side panel.
   */
  submenu?: 'below' | 'side';
  /** Default style of the system's breadcrumbs (separator, icons, appearance). */
  breadcrumbTemplate?: BreadcrumbStyle;
  /** Content of the sidebar footer (ecosystem brand, links…). */
  sidebarFooter?: ReactNode;
  /** Footer of the content area, always visible at the bottom of the screen (authorship, rights, links…). */
  footer?: ReactNode;
  /** Replaces the default search (menu filter). `false` removes it. */
  search?: ReactNode | false;
  searchPlaceholder?: string;
  onSearch?: (termo: string) => void;
  /** Extra controls on the right of the top bar (disappear on phones). */
  topbarExtras?: ReactNode;
  /**
   * System context selector (e.g. `ContextSwitcher` with Personal × Company, or the branch), on the left of
   * the top bar. Stays visible on phones too.
   */
  context?: ReactNode;
  /**
   * Languages of the top bar selector, next to the theme (e.g. `['pt-BR', 'en', 'es']`). Without the prop,
   * the selector doesn't show. The change goes to `PreferencesProvider`.
   */
  languages?: Language[];
  children?: ReactNode;
}

const DENSIDADES: Array<{ value: Density; icon: string }> = [
  { value: 'compact', icon: 'minus' },
  { value: 'comfortable', icon: 'equal' },
  { value: 'spacious', icon: 'menu' },
];

type Menu = 'densidade' | 'dev' | 'sino' | 'user' | 'compact' | null;

const CHAVE_SIDEBAR = 'kl-sidebar-expanded';
/** 0.x key, read while the 1.0 one doesn't exist. */
const CHAVE_SIDEBAR_ANTIGA = 'lp-sidebar-expandida';

function useMedia(consulta: string) {
  const [casa, setCasa] = useState(() => typeof window !== 'undefined' && window.matchMedia(consulta).matches);
  useEffect(() => {
    const mq = window.matchMedia(consulta);
    const h = () => setCasa(mq.matches);
    h();
    mq.addEventListener('change', h);
    return () => mq.removeEventListener('change', h);
  }, [consulta]);
  return casa;
}

function lerExpandida(): boolean {
  try {
    return (localStorage.getItem(CHAVE_SIDEBAR) ?? localStorage.getItem(CHAVE_SIDEBAR_ANTIGA)) !== '0';
  } catch {
    return true;
  }
}

function achatar(nav: NavSection[]): SearchItem[] {
  const lista: SearchItem[] = [];
  const visitar = (itens: NavItem[], trilha: string[], icone?: IconProp) => {
    for (const i of itens) {
      if (i.disabled) continue;
      if (i.children?.length) visitar(i.children, [...trilha, i.label], i.icon ?? icone);
      else if (i.route)
        lista.push({
          label: i.label,
          route: i.route,
          icon: i.icon ?? icone,
          breadcrumb: trilha.join(' › ') || undefined,
          reload: i.reload || undefined,
        });
    }
  };
  nav.forEach((s) => visitar(s.items, s.label ? [s.label] : []));
  return lista;
}

function ItensMenu({ items: itens, onSelect: aoEscolher }: { items: MenuItem[]; onSelect: (id: string) => void }) {
  return (
    <>
      {itens.map((item) => (
        <Fragment key={item.id}>
          {item.dividerBefore && <div className="kl-tb-menu-ln" aria-hidden="true" />}
          <button type="button" className={cx('kl-tb-menu-item', item.destructive && 'kl-danger')} onClick={() => aoEscolher(item.id)}>
            {item.icon && <Icon icon={item.icon} />}
            <span>{item.label}</span>
          </button>
        </Fragment>
      ))}
    </>
  );
}

/**
 * Frame of the authenticated app: collapsible sidebar (with submenus in a side
 * panel), topbar with search, density, theme, notifications and profile.
 * Responsive: below 64rem the sidebar becomes an overlay; below 48rem, a
 * drawer with a hamburger.
 */
export function AppShell({
  brand: marca,
  nav,
  currentRoute: rotaAtual,
  onNavigate: aoNavegar,
  renderLink,
  user: usuario,
  userMenu: menuUsuario = [],
  onUserMenuSelect: aoEscolherMenuUsuario,
  notifications: notificacoes,
  onNotificationSelect: aoEscolherNotificacao,
  devMenu: menuDesenvolvimento = [],
  onDevMenuSelect: aoEscolherMenuDesenvolvimento,
  environment: ambiente,
  version: versao,
  sidebarFooter: rodapeSidebar,
  footer: rodape,
  breadcrumbTemplate: modeloTrilha,
  submenu = 'below',
  search: busca,
  searchPlaceholder: placeholderBuscaProp,
  onSearch: aoBuscar,
  topbarExtras: complementosTopbar,
  context: contexto,
  languages: idiomas,
  children,
}: AppShellProps) {
  const t = useMessages();
  const idioma = useLanguage();
  const placeholderBusca = placeholderBuscaProp ?? t.estrutura.buscarNoSistema;
  const prefs = useOptionalPreferences();
  const idConteudo = `kl-content-${useId().replace(/:/g, '')}`;
  const estreito = useMedia('(max-width: 64rem)');
  const movel = useMedia('(max-width: 48rem)');

  const [expandida, setExpandida] = useState(() => !estreito && lerExpandida());
  const [aside, setAside] = useState<string | null>(null);
  // height (px) of the item that opened the floating card, with the sidebar collapsed
  const [asideTopo, setAsideTopo] = useState(0);
  const [subAbertos, setSubAbertos] = useState<Set<string>>(new Set());
  const [menu, setMenu] = useState<Menu>(null);
  const [logoOk, setLogoOk] = useState(true);

  const sidebarRef = useRef<HTMLElement>(null);
  const asideRef = useRef<HTMLDivElement>(null);
  const direitaRef = useRef<HTMLDivElement>(null);
  const conteudoRef = useRef<HTMLElement>(null);

  // narrow screens start (and return) collapsed
  useEffect(() => {
    if (estreito) setExpandida(false);
    else setExpandida(lerExpandida());
  }, [estreito]);

  // a new page starts at the top (the scroll belongs to <main>, not the window)
  useEffect(() => {
    conteudoRef.current?.scrollTo({ top: 0 });
  }, [rotaAtual]);

  const alternarSidebar = () => {
    setExpandida((e) => {
      const nova = !e;
      if (!estreito) {
        try {
          localStorage.setItem(CHAVE_SIDEBAR, nova ? '1' : '0');
        } catch {
          /* sem armazenamento: segue */
        }
      }
      return nova;
    });
  };

  const fecharMenus = useCallback(() => setMenu(null), []);
  const fecharAside = useCallback(() => setAside(null), []);
  useCliqueFora([direitaRef], menu !== null, fecharMenus);
  useCliqueFora([sidebarRef, asideRef], aside !== null, fecharAside);

  useEffect(() => {
    if (!menu && !aside) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setMenu(null);
      setAside(null);
    };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [menu, aside]);

  // Only ONE item is active: the one with the most specific route matching the current one.
  // On /pedidos/novo, "Novo pedido" wins over "Pedidos"; on /perfil/editar (outside
  // the menu), the prefix still lights up "Meu perfil".
  const rotaAtiva = useMemo(() => {
    if (!rotaAtual) return undefined;
    const casa = (rota: string) =>
      rota === '/' ? rotaAtual === '/' : rotaAtual === rota || rotaAtual.startsWith(rota.endsWith('/') ? rota : `${rota}/`);
    let melhor: string | undefined;
    const visitar = (itens: NavItem[]) => {
      for (const i of itens) {
        if (i.route && casa(i.route) && (!melhor || i.route.length > melhor.length)) melhor = i.route;
        if (i.children) visitar(i.children);
      }
    };
    nav.forEach((secao) => visitar(secao.items));
    return melhor;
  }, [nav, rotaAtual]);
  const ativo = useCallback((rota?: string) => !!rota && rota === rotaAtiva, [rotaAtiva]);
  // routes with a full reload: the breadcrumb and the brand build links with the route only,
  // so the item's marking applies to any link pointing to it
  const rotasRecarregar = useMemo(() => {
    const rotas = new Set<string>();
    if (marca.reload) rotas.add(marca.href ?? '/');
    const visitar = (itens: NavItem[]) => {
      for (const i of itens) {
        if (i.reload && i.route) rotas.add(i.route);
        if (i.children) visitar(i.children);
      }
    };
    nav.forEach((secao) => visitar(secao.items));
    return rotas;
  }, [nav, marca.reload, marca.href]);
  const grupoAtivo = (item: NavItem): boolean => !!item.children?.some((f) => ativo(f.route) || grupoAtivo(f));

  // accordion: with the sidebar expanded, groups open downward
  const emLinha = submenu === 'below' && expandida;
  const alternarGrupo = (chave: string) =>
    setSubAbertos((s) => {
      const n = new Set(s);
      if (n.has(chave)) n.delete(chave);
      else n.add(chave);
      return n;
    });
  // on reaching a page, its group(s) open (and the user can still close them)
  useEffect(() => {
    const chaves: string[] = [];
    const visitar = (itens: NavItem[], pai: string): boolean => {
      let achou = false;
      for (const i of itens) {
        const chave = pai ? `${pai}›${i.label}` : i.label;
        if (i.children && visitar(i.children, chave)) {
          chaves.push(chave);
          achou = true;
        } else if (!i.children && ativo(i.route)) achou = true;
      }
      return achou;
    };
    nav.forEach((s) => visitar(s.items, ''));
    if (chaves.length) setSubAbertos((s) => new Set([...s, ...chaves]));
  }, [nav, ativo]);
  // switched to opening downward: the side panel goes away
  useEffect(() => {
    if (emLinha) setAside(null);
  }, [emLinha]);

  const aoNavegou = () => {
    setAside(null);
    if (estreito) setExpandida(false);
  };

  const link = (item: NavItem, className: string, conteudo: ReactNode) => {
    const on = ativo(item.route);
    const recarregar = !!item.reload || (!!item.route && rotasRecarregar.has(item.route));
    const props: LinkProps = {
      href: item.route ?? '#',
      className: cx(className, on && 'kl-active', item.disabled && 'kl-is-disabled'),
      'aria-current': on ? 'page' : undefined,
      'aria-disabled': item.disabled || undefined,
      children: conteudo,
      onClick: (e) => {
        if (item.disabled) {
          e.preventDefault();
          return;
        }
        if (aoNavegar && item.route && !recarregar) {
          e.preventDefault();
          aoNavegar(item.route);
        }
        aoNavegou();
      },
    };
    return renderLink && !recarregar ? renderLink(props, item) : <a {...props} />;
  };

  // current page breadcrumb: Home › section › group(s) › menu item
  const trilha = useMemo(() => {
    const inicio: BreadcrumbItem = { label: t.estrutura.inicio, route: marca.href ?? '/', icon: 'house' };
    const caminho = menuPath(nav, ativo);
    const fim = caminho[caminho.length - 1];
    return {
      items: !fim || fim.route === inicio.route ? [inicio] : [inicio, ...caminho],
      link: (rota: string, conteudo: ReactNode, className: string) => link({ label: '', route: rota }, className, conteudo),
      variant: modeloTrilha,
    };
    // `link` lê aoNavegar/renderLink do render atual
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nav, ativo, marca.href, aoNavegar, renderLink, modeloTrilha, rotasRecarregar, t]);

  /** Children of a group opened downward (any depth). */
  const renderFilhos = (itens: NavItem[], chavePai: string): ReactNode =>
    itens.map((filho) => {
      if (!filho.children?.length) {
        return (
          <Fragment key={filho.label}>
            {link(
              filho,
              'kl-nav-sub',
              <>
                <span className="kl-nav-sub-icon">
                  <Icon icon={filho.icon ?? 'chevron-right'} />
                </span>
                <span className="kl-nav-sub-text">{filho.label}</span>
              </>,
            )}
          </Fragment>
        );
      }
      const chave = `${chavePai}›${filho.label}`;
      const aberto = subAbertos.has(chave);
      return (
        <div key={filho.label} className={cx('kl-nav-sub-group', aberto && 'kl-sub-open', grupoAtivo(filho) && 'kl-has-active')}>
          <button
            type="button"
            className={cx('kl-nav-sub kl-nav-sub-parent', filho.disabled && 'kl-is-disabled')}
            disabled={filho.disabled}
            aria-expanded={aberto}
            onClick={() => alternarGrupo(chave)}
          >
            <span className="kl-nav-sub-icon">
              <Icon icon={filho.icon ?? 'folder'} />
            </span>
            <span className="kl-nav-sub-text">{filho.label}</span>
            <Icon icon="chevron-down" className="kl-nav-ch kl-nav-ch--rotate" />
          </button>
          {aberto && (
            <div className="kl-nav-sub-grandchildren" role="group" aria-label={filho.label}>
              {renderFilhos(filho.children, chave)}
            </div>
          )}
        </div>
      );
    });

  const itensBusca = useMemo(() => achatar(nav), [nav]);
  const itemAside = useMemo(() => {
    for (const s of nav) for (const i of s.items) if (i.label === aside && i.children) return i;
    return null;
  }, [nav, aside]);

  const naoLidas = notificacoes?.filter((n) => n.unread).length ?? 0;
  const temDev = menuDesenvolvimento.length > 0;
  const densidadeAtual = DENSIDADES.find((d) => d.value === prefs?.density) ?? DENSIDADES[1];

  const alternarMenu = (m: Exclude<Menu, null>) => setMenu((atual) => (atual === m ? null : m));
  const escolher = (fn?: (id: string) => void) => (id: string) => {
    setMenu(null);
    fn?.(id);
  };

  const avatar = usuario && (
    <Avatar className="kl-avatar-top" tone="dark" size="1.875rem" name={usuario.name} photo={usuario.photo} initials={usuario.initials} />
  );

  const cabecalhoUsuario = usuario && (
    <div className="kl-tb-menu-head">
      {avatar}
      <div className="kl-tb-menu-head-text">
        <div className="kl-profile-name">{usuario.name}</div>
        {usuario.role && <div className="kl-profile-role">{usuario.role}</div>}
      </div>
    </div>
  );

  const menuDensidade = prefs && (
    <>
      {DENSIDADES.map((d) => (
        <button
          key={d.value}
          type="button"
          className={cx('kl-tb-menu-item', prefs.density === d.value && 'kl-active')}
          aria-pressed={prefs.density === d.value}
          onClick={() => prefs.setDensity(d.value)}
        >
          <Icon icon={d.icon} />
          <span>{t.estrutura[d.value]}</span>
          {prefs.density === d.value && <Icon icon="check" className="kl-tb-menu-check" />}
        </button>
      ))}
    </>
  );

  const buscaPadrao =
    busca === undefined ? (
      <CommandSearch placeholder={placeholderBusca} menuItems={itensBusca} onNavigate={aoNavegar} onSearch={aoBuscar} />
    ) : (
      busca || null
    );

  return (
    <div className="kl-shell">
      <div className={cx('kl-layout', expandida && 'kl-sidebar-expanded', estreito && 'kl-vp-narrow', movel && 'kl-vp-mobile')}>
        <a
          className="kl-skip-link"
          href={`#${idConteudo}`}
          onClick={(e) => {
            e.preventDefault();
            conteudoRef.current?.focus();
          }}
        >
          {t.estrutura.pularConteudo}
        </a>
        {estreito && expandida && <div className="kl-sidebar-backdrop" aria-hidden="true" onClick={() => setExpandida(false)} />}

        {/* ===== SIDEBAR ===== */}
        <aside className="kl-sidebar" ref={sidebarRef}>
          {ambiente?.label && (
            <div className="kl-env" data-sev={ambiente.severity ?? 'warning'} title={ambiente.label}>
              <span className="kl-sr">{t.estrutura.ambienteSr}</span>
              <span className="kl-env-full">{ambiente.label}</span>
              <span className="kl-env-abbr" aria-hidden="true">
                {ambiente.initials ?? ambiente.label.slice(0, 3)}
              </span>
            </div>
          )}
          <div className="kl-sidebar-head">
            <a
              className="kl-brand-logo"
              href={marca.href ?? '/'}
              aria-label={marca.name}
              onClick={(e) => {
                if (aoNavegar && !marca.reload) {
                  e.preventDefault();
                  aoNavegar(marca.href ?? '/');
                }
              }}
            >
              {marca.logo && logoOk ? (
                <img className="kl-brand-img" src={marca.logo} alt="" onError={() => setLogoOk(false)} />
              ) : (
                <Icon icon="shield" />
              )}
            </a>
            <span className="kl-brand-name">
              <b>{marca.name}</b>
              {marca.subtitle && <span>{marca.subtitle}</span>}
            </span>
            <Tooltip text={expandida ? t.estrutura.recolherMenu : t.estrutura.expandirMenu}>
              <button
                type="button"
                className="kl-ham"
                onClick={alternarSidebar}
                aria-label={expandida ? t.estrutura.recolherMenu : t.estrutura.expandirMenu}
                aria-expanded={expandida}
              >
                <Icon icon="chevrons-left" />
              </button>
            </Tooltip>
          </div>

          <div className="kl-sidebar-divline" />

          <nav className="kl-sidebar-nav" aria-label={t.comum.menuPrincipal} onScroll={!expandida && aside ? fecharAside : undefined}>
            {nav.map((sec, si) => (
              <Fragment key={si}>
                {sec.label && (
                  <div className="kl-sidebar-group">
                    <span>{sec.label}</span>
                    <span className="kl-sidebar-group-ln" />
                  </div>
                )}
                <div className="kl-sidebar-items">
                  {sec.items.map((item) =>
                    !item.children ? (
                      <Tooltip key={item.label} text={expandida ? undefined : item.label} position="right" delay={150}>
                        {link(
                          item,
                          'kl-nav-item',
                          <>
                            <span className="kl-nav-tile">
                              <Icon icon={item.icon ?? 'circle'} />
                            </span>
                            <span className="kl-nav-text">{item.label}</span>
                          </>,
                        )}
                      </Tooltip>
                    ) : (
                      emLinha ? (
                        <div
                          key={item.label}
                          className={cx('kl-nav-group', subAbertos.has(item.label) && 'kl-group-open', grupoAtivo(item) && 'kl-has-active')}
                        >
                          <button
                            type="button"
                            className={cx('kl-nav-item kl-nav-parent', item.disabled && 'kl-is-disabled')}
                            disabled={item.disabled}
                            aria-expanded={subAbertos.has(item.label)}
                            onClick={() => alternarGrupo(item.label)}
                          >
                            <span className="kl-nav-tile">
                              <Icon icon={item.icon ?? 'folder'} />
                            </span>
                            <span className="kl-nav-text">{item.label}</span>
                            <Icon icon="chevron-down" className="kl-nav-ch kl-nav-ch--rotate" />
                          </button>
                          {subAbertos.has(item.label) && (
                            <div className="kl-nav-children" role="group" aria-label={item.label}>
                              {renderFilhos(item.children, item.label)}
                            </div>
                          )}
                        </div>
                      ) : (
                      <div
                        key={item.label}
                        className={cx('kl-nav-group', aside === item.label && 'kl-aside-on', grupoAtivo(item) && 'kl-has-active')}
                      >
                        <button
                          type="button"
                          className={cx('kl-nav-item kl-nav-parent', item.disabled && 'kl-is-disabled')}
                          disabled={item.disabled}
                          aria-expanded={aside === item.label}
                          onClick={(e) => {
                            setAsideTopo(e.currentTarget.getBoundingClientRect().top);
                            setAside((a) => (a === item.label ? null : item.label));
                          }}
                        >
                          <span className="kl-nav-tile">
                            <Icon icon={item.icon ?? 'folder'} />
                          </span>
                          <span className="kl-nav-text">{item.label}</span>
                          <Icon icon="chevron-right" className="kl-nav-ch" />
                        </button>
                      </div>
                      )
                    ),
                  )}
                </div>
              </Fragment>
            ))}
          </nav>

          {(rodapeSidebar || versao) && (
            <div className="kl-sidebar-foot">
              <div className="kl-sidebar-divline" />
              {rodapeSidebar && <div className="kl-sidebar-footer">{rodapeSidebar}</div>}
              {versao && (
                <span className="kl-version">
                  <span className="kl-sr">{t.estrutura.versaoSr}</span>
                  {versao}
                </span>
              )}
            </div>
          )}
        </aside>

        {/* ===== SUBMENU PANEL ===== */}
        {itemAside && (
          <div
            className={cx('kl-sidebar-aside', !expandida && 'kl-aside--floating')}
            ref={asideRef}
            role="region"
            aria-label={interpolate(t.estrutura.submenu, { nome: itemAside.label })}
            style={!expandida ? ({ '--aside-topo': `${Math.max(8, Math.min(asideTopo, window.innerHeight - 320))}px` } as CSSProperties) : undefined}
          >
            <div className="kl-aside-head">
              <span className="kl-aside-icon">
                <Icon icon={itemAside.icon ?? 'folder'} />
              </span>
              <span className="kl-aside-title">{itemAside.label}</span>
              <button type="button" className="kl-aside-x" aria-label={t.estrutura.fecharSubmenu} title={t.comum.fechar} onClick={() => setAside(null)}>
                <Icon icon="x" />
              </button>
            </div>
            <div className="kl-aside-body">
              {itemAside.children!.map((filho) => {
                if (!filho.children?.length) {
                  return (
                    <Fragment key={filho.label}>
                      {link(
                        filho,
                        'kl-nav-sub',
                        <>
                          <span className="kl-nav-sub-icon">
                            <Icon icon={filho.icon ?? 'chevron-right'} />
                          </span>
                          <span className="kl-nav-sub-text">{filho.label}</span>
                        </>,
                      )}
                    </Fragment>
                  );
                }
                const chave = `${itemAside.label}›${filho.label}`;
                const aberto = subAbertos.has(chave) || grupoAtivo(filho);
                return (
                  <div key={filho.label} className={cx('kl-nav-sub-group', aberto && 'kl-sub-open', grupoAtivo(filho) && 'kl-has-active')}>
                    <button
                      type="button"
                      className={cx('kl-nav-sub kl-nav-sub-parent', filho.disabled && 'kl-is-disabled')}
                      disabled={filho.disabled}
                      aria-expanded={aberto}
                      onClick={() =>
                        setSubAbertos((s) => {
                          const n = new Set(s);
                          if (n.has(chave)) n.delete(chave);
                          else n.add(chave);
                          return n;
                        })
                      }
                    >
                      <span className="kl-nav-sub-icon">
                        <Icon icon={filho.icon ?? 'folder'} />
                      </span>
                      <span className="kl-nav-sub-text">{filho.label}</span>
                      <Icon icon={aberto ? 'chevron-up' : 'chevron-down'} className="kl-nav-ch" />
                    </button>
                    {aberto && (
                      <div className="kl-nav-sub-grandchildren" role="group" aria-label={filho.label}>
                        {filho.children.map((neto) => (
                          <Fragment key={neto.label}>
                            {link(
                              neto,
                              'kl-nav-sub kl-nav-sub-grandchild',
                              <>
                                <span className="kl-nav-sub-icon">
                                  <Icon icon={neto.icon ?? 'chevron-right'} />
                                </span>
                                <span className="kl-nav-sub-text">{neto.label}</span>
                              </>,
                            )}
                          </Fragment>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ===== MAIN ===== */}
        <div className="kl-main">
          <header className="kl-topbar">
            {movel && (
              <button type="button" className="kl-tb-icon" onClick={alternarSidebar} aria-label={t.estrutura.abrirMenu} aria-expanded={expandida}>
                <Icon icon="menu" />
              </button>
            )}
            {!expandida && (
              <span className="kl-tb-system">
                <b>{marca.name}</b>
                {marca.subtitle && <span>{marca.subtitle}</span>}
              </span>
            )}

            {contexto && <div className="kl-tb-context">{contexto}</div>}

            {!movel && buscaPadrao}

            <div className="kl-tb-right" ref={direitaRef}>
              {!movel && (
                <>
                  {complementosTopbar}
                  {prefs && (
                    <div className="kl-tb-menu-wrap">
                      <Tooltip text={interpolate(t.estrutura.densidadeAtual, { nome: t.estrutura[densidadeAtual.value] })}>
                        <button
                          type="button"
                          className={cx('kl-tb-icon', menu === 'densidade' && 'kl-menu-open')}
                          aria-expanded={menu === 'densidade'}
                          aria-label={interpolate(t.estrutura.densidadeAtual, { nome: t.estrutura[densidadeAtual.value] })}
                          onClick={() => alternarMenu('densidade')}
                        >
                          <Icon icon={densidadeAtual.icon} />
                        </button>
                      </Tooltip>
                      {menu === 'densidade' && (
                        <div className="kl-tb-menu" role="group" aria-label={t.estrutura.densidade}>
                          <div className="kl-tb-menu-title">{t.estrutura.densidade}</div>
                          {menuDensidade}
                        </div>
                      )}
                    </div>
                  )}

                  {temDev && (
                    <div className="kl-tb-menu-wrap">
                      <Tooltip text={t.estrutura.desenvolvimento}>
                        <button
                          type="button"
                          className={cx('kl-tb-icon', menu === 'dev' && 'kl-menu-open')}
                          aria-expanded={menu === 'dev'}
                          aria-label={t.estrutura.desenvolvimento}
                          onClick={() => alternarMenu('dev')}
                        >
                          <Icon icon="code" />
                        </button>
                      </Tooltip>
                      {menu === 'dev' && (
                        <div className="kl-tb-menu" role="group" aria-label={t.estrutura.desenvolvimento}>
                          <ItensMenu items={menuDesenvolvimento} onSelect={escolher(aoEscolherMenuDesenvolvimento)} />
                        </div>
                      )}
                    </div>
                  )}

                  {prefs && (
                    <Tooltip text={prefs.dark ? t.comum.temaClaro : t.comum.temaEscuro}>
                      <button
                        type="button"
                        className="kl-tb-icon"
                        aria-label={prefs.dark ? t.comum.temaClaro : t.comum.temaEscuro}
                        onClick={prefs.toggleTheme}
                      >
                        <Icon icon={prefs.dark ? 'sun' : 'moon'} />
                      </button>
                    </Tooltip>
                  )}
                </>
              )}

              {/* language: only with the `languages` prop; also shows on mobile */}
              {idiomas && idiomas.length > 1 && <LanguagePicker languages={idiomas} appearance="icon" />}

              {notificacoes && (
                <div className="kl-tb-menu-wrap">
                  <Tooltip text={t.estrutura.notificacoes}>
                    <button
                      type="button"
                      className={cx('kl-tb-icon kl-tb-bell', menu === 'sino' && 'kl-menu-open')}
                      aria-expanded={menu === 'sino'}
                      aria-label={naoLidas ? pluralize(idioma, naoLidas, t.estrutura.naoLidas) : t.estrutura.notificacoes}
                      onClick={() => alternarMenu('sino')}
                    >
                      <Icon icon="bell" />
                      {naoLidas > 0 && <span className="kl-bell-dot" aria-hidden="true" />}
                    </button>
                  </Tooltip>
                  {menu === 'sino' && (
                    <div className="kl-tb-menu kl-tb-menu-notif" role="group" aria-label={t.estrutura.notificacoes}>
                      <div className="kl-tb-menu-title">
                        <span>{t.estrutura.notificacoes}</span>
                        {naoLidas > 0 && <span className="kl-notif-count">{interpolate(t.estrutura.naoLidasCurto, { n: naoLidas })}</span>}
                      </div>
                      {notificacoes.length ? (
                        notificacoes.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            className={cx('kl-tb-menu-item kl-notif-item', n.unread && 'kl-unread')}
                            onClick={() => escolher(aoEscolherNotificacao)(n.id)}
                          >
                            <span className="kl-notif-icon">
                              <Icon icon={n.icon ?? 'bell'} />
                            </span>
                            <span className="kl-notif-text">
                              <span className="kl-notif-title">{n.title}</span>
                              {n.description && <span className="kl-notif-desc">{n.description}</span>}
                              {n.time && <span className="kl-notif-time">{n.time}</span>}
                            </span>
                            {n.unread && <span className="kl-notif-dot" aria-hidden="true" />}
                          </button>
                        ))
                      ) : (
                        <p className="kl-notif-empty">
                          <Icon icon="circle-check" />
                          {t.estrutura.semNotificacoesTudo}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {usuario &&
                (!movel ? (
                  <>
                    <span className="kl-tb-divider" />
                    <div className="kl-tb-menu-wrap">
                      <button
                        type="button"
                        className={cx('kl-profile', !menuUsuario.length && 'kl-no-menu')}
                        aria-expanded={menuUsuario.length ? menu === 'user' : undefined}
                        aria-label={interpolate(t.estrutura.usuario, { nome: usuario.name })}
                        onClick={() => menuUsuario.length && alternarMenu('user')}
                      >
                        {avatar}
                        <div className="kl-profile-info">
                          <div className="kl-profile-name">{usuario.name}</div>
                          {usuario.role && <div className="kl-profile-role">{usuario.role}</div>}
                        </div>
                        {menuUsuario.length > 0 && (
                          <Icon icon="chevron-down" className={cx('kl-profile-caret', menu === 'user' && 'kl-caret-open')} />
                        )}
                      </button>
                      {menu === 'user' && (
                        <div className="kl-tb-menu kl-tb-menu-user" role="group" aria-label={t.estrutura.menuUsuario}>
                          {cabecalhoUsuario}
                          <ItensMenu items={menuUsuario} onSelect={escolher(aoEscolherMenuUsuario)} />
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="kl-tb-menu-wrap">
                    <button
                      type="button"
                      className="kl-profile"
                      aria-expanded={menu === 'compact'}
                      aria-label={interpolate(t.estrutura.contaDe, { nome: usuario.name })}
                      onClick={() => alternarMenu('compact')}
                    >
                      {avatar}
                    </button>
                    {menu === 'compact' && (
                      <div className="kl-tb-menu kl-tb-menu-compact" role="group" aria-label={t.estrutura.contaPreferencias}>
                        {cabecalhoUsuario}
                        {aoBuscar && (
                          <div className="kl-cmd-search" role="search">
                            <Icon icon="search" />
                            <input
                              type="search"
                              className="kl-cmd-search-input"
                              placeholder={placeholderBusca}
                              aria-label={t.estrutura.buscaGlobal}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  aoBuscar(e.currentTarget.value.trim());
                                  setMenu(null);
                                }
                              }}
                            />
                          </div>
                        )}
                        {prefs && (
                          <>
                            <div className="kl-tb-menu-title">{t.estrutura.aparencia}</div>
                            <button type="button" className="kl-tb-menu-item" onClick={prefs.toggleTheme}>
                              <Icon icon={prefs.dark ? 'sun' : 'moon'} />
                              <span>{prefs.dark ? t.comum.temaClaro : t.comum.temaEscuro}</span>
                            </button>
                          </>
                        )}
                        {temDev && (
                          <>
                            <div className="kl-tb-menu-title">{t.estrutura.desenvolvimento}</div>
                            <ItensMenu items={menuDesenvolvimento} onSelect={escolher(aoEscolherMenuDesenvolvimento)} />
                          </>
                        )}
                        {prefs && (
                          <>
                            <div className="kl-tb-menu-title">{t.estrutura.densidade}</div>
                            {menuDensidade}
                          </>
                        )}
                        {menuUsuario.length > 0 && (
                          <>
                            <div className="kl-tb-menu-ln" aria-hidden="true" />
                            <ItensMenu items={menuUsuario} onSelect={escolher(aoEscolherMenuUsuario)} />
                          </>
                        )}
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </header>

          <main className="kl-content" id={idConteudo} ref={conteudoRef} tabIndex={-1}>
            <div className="kl-content-inner">
              <ProvedorTrilha value={trilha}>{children}</ProvedorTrilha>
            </div>
          </main>
          {rodape && <footer className="kl-footer">{rodape}</footer>}
        </div>
      </div>
    </div>
  );
}
