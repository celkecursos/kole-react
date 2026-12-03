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
import { useClickOutside } from '../../utils/useClickOutside';
import { Avatar } from '../Avatar/Avatar';
import { LanguagePicker } from '../LanguagePicker/LanguagePicker';
import { CommandSearch, type SearchItem } from '../CommandSearch/CommandSearch';
import { Tooltip } from '../Tooltip/Tooltip';
import { BreadcrumbProvider, menuPath, type BreadcrumbItem, type BreadcrumbStyle } from '../Breadcrumb/Breadcrumb';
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
  onNavigate?: (route: string) => void;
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
  onSearch?: (term: string) => void;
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

const DENSITIES: Array<{ value: Density; icon: string }> = [
  { value: 'compact', icon: 'minus' },
  { value: 'comfortable', icon: 'equal' },
  { value: 'spacious', icon: 'menu' },
];

type Menu = 'densidade' | 'dev' | 'sino' | 'user' | 'compact' | null;

const SIDEBAR_KEY = 'kl-sidebar-expanded';
/** 0.x key, read while the 1.0 one doesn't exist. */
const OLD_SIDEBAR_KEY = 'lp-sidebar-expandida';

function useMedia(query: string) {
  const [matches, setMatches] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const h = () => setMatches(mq.matches);
    h();
    mq.addEventListener('change', h);
    return () => mq.removeEventListener('change', h);
  }, [query]);
  return matches;
}

function readExpanded(): boolean {
  try {
    return (localStorage.getItem(SIDEBAR_KEY) ?? localStorage.getItem(OLD_SIDEBAR_KEY)) !== '0';
  } catch {
    return true;
  }
}

function flatten(nav: NavSection[]): SearchItem[] {
  const list: SearchItem[] = [];
  const visit = (items: NavItem[], breadcrumb: string[], icon?: IconProp) => {
    for (const i of items) {
      if (i.disabled) continue;
      if (i.children?.length) visit(i.children, [...breadcrumb, i.label], i.icon ?? icon);
      else if (i.route)
        list.push({
          label: i.label,
          route: i.route,
          icon: i.icon ?? icon,
          breadcrumb: breadcrumb.join(' › ') || undefined,
          reload: i.reload || undefined,
        });
    }
  };
  nav.forEach((s) => visit(s.items, s.label ? [s.label] : []));
  return list;
}

function MenuItems({ items, onSelect }: { items: MenuItem[]; onSelect: (id: string) => void }) {
  return (
    <>
      {items.map((item) => (
        <Fragment key={item.id}>
          {item.dividerBefore && <div className="kl-tb-menu-ln" aria-hidden="true" />}
          <button type="button" className={cx('kl-tb-menu-item', item.destructive && 'kl-danger')} onClick={() => onSelect(item.id)}>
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
  brand,
  nav,
  currentRoute,
  onNavigate,
  renderLink,
  user,
  userMenu = [],
  onUserMenuSelect,
  notifications,
  onNotificationSelect,
  devMenu = [],
  onDevMenuSelect,
  environment,
  version,
  sidebarFooter,
  footer: footerNode,
  breadcrumbTemplate,
  submenu = 'below',
  search,
  searchPlaceholder: searchPlaceholderProp,
  onSearch,
  topbarExtras,
  context,
  languages,
  children,
}: AppShellProps) {
  const t = useMessages();
  const language = useLanguage();
  const searchPlaceholder = searchPlaceholderProp ?? t.appShell.searchPlaceholder;
  const prefs = useOptionalPreferences();
  const contentId = `kl-content-${useId().replace(/:/g, '')}`;
  const narrow = useMedia('(max-width: 64rem)');
  const mobile = useMedia('(max-width: 48rem)');

  const [expanded, setExpanded] = useState(() => !narrow && readExpanded());
  const [aside, setAside] = useState<string | null>(null);
  // height (px) of the item that opened the floating card, with the sidebar collapsed
  const [topAside, setTopAside] = useState(0);
  const [openSubs, setOpenSubs] = useState<Set<string>>(new Set());
  const [menu, setMenu] = useState<Menu>(null);
  const [logoOk, setLogoOk] = useState(true);

  const sidebarRef = useRef<HTMLElement>(null);
  const asideRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLElement>(null);
  const footerRef = useRef<HTMLElement>(null);

  // the footer's height in --footer-h: full-height pages (Form, page Tabs) leave room for it,
  // otherwise the content scrolls by the footer's height even when the page is short
  const hasFooter = Boolean(footerNode);
  useEffect(() => {
    const footer = footerRef.current;
    const main = footer?.parentElement;
    if (!footer || !main || typeof ResizeObserver === 'undefined') return;
    const paint = () => main.style.setProperty('--footer-h', `${footer.offsetHeight}px`);
    paint();
    const observer = new ResizeObserver(paint);
    observer.observe(footer);
    return () => {
      observer.disconnect();
      main.style.removeProperty('--footer-h');
    };
  }, [hasFooter]);

  // narrow screens start (and return) collapsed
  useEffect(() => {
    if (narrow) setExpanded(false);
    else setExpanded(readExpanded());
  }, [narrow]);

  // a new page starts at the top (the scroll belongs to <main>, not the window)
  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0 });
  }, [currentRoute]);

  const toggleSidebar = () => {
    setExpanded((e) => {
      const next = !e;
      if (!narrow) {
        try {
          localStorage.setItem(SIDEBAR_KEY, next ? '1' : '0');
        } catch {
          /* sem armazenamento: segue */
        }
      }
      return next;
    });
  };

  const closeMenus = useCallback(() => setMenu(null), []);
  const closeAside = useCallback(() => setAside(null), []);
  useClickOutside([rightRef], menu !== null, closeMenus);
  useClickOutside([sidebarRef, asideRef], aside !== null, closeAside);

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
  // On /orders/new, "Novo pedido" wins over "Pedidos"; on /profile/edit (outside
  // the menu), the prefix still lights up "Meu perfil".
  const activeRoute = useMemo(() => {
    if (!currentRoute) return undefined;
    const matches = (route: string) =>
      route === '/' ? currentRoute === '/' : currentRoute === route || currentRoute.startsWith(route.endsWith('/') ? route : `${route}/`);
    let best: string | undefined;
    const visit = (items: NavItem[]) => {
      for (const i of items) {
        if (i.route && matches(i.route) && (!best || i.route.length > best.length)) best = i.route;
        if (i.children) visit(i.children);
      }
    };
    nav.forEach((section) => visit(section.items));
    return best;
  }, [nav, currentRoute]);
  const active = useCallback((route?: string) => !!route && route === activeRoute, [activeRoute]);
  // routes with a full reload: the breadcrumb and the brand build links with the route only,
  // so the item's marking applies to any link pointing to it
  const reloadRoutes = useMemo(() => {
    const routes = new Set<string>();
    if (brand.reload) routes.add(brand.href ?? '/');
    const visit = (items: NavItem[]) => {
      for (const i of items) {
        if (i.reload && i.route) routes.add(i.route);
        if (i.children) visit(i.children);
      }
    };
    nav.forEach((section) => visit(section.items));
    return routes;
  }, [nav, brand.reload, brand.href]);
  const activeGroup = (item: NavItem): boolean => !!item.children?.some((f) => active(f.route) || activeGroup(f));

  // accordion: with the sidebar expanded, groups open downward
  const inline = submenu === 'below' && expanded;
  const toggleGroup = (key: string) =>
    setOpenSubs((s) => {
      const n = new Set(s);
      if (n.has(key)) n.delete(key);
      else n.add(key);
      return n;
    });
  // on reaching a page, its group(s) open (and the user can still close them)
  useEffect(() => {
    const keys: string[] = [];
    const visit = (items: NavItem[], parent: string): boolean => {
      let found = false;
      for (const i of items) {
        const key = parent ? `${parent}›${i.label}` : i.label;
        if (i.children && visit(i.children, key)) {
          keys.push(key);
          found = true;
        } else if (!i.children && active(i.route)) found = true;
      }
      return found;
    };
    nav.forEach((s) => visit(s.items, ''));
    if (keys.length) setOpenSubs((s) => new Set([...s, ...keys]));
  }, [nav, active]);
  // switched to opening downward: the side panel goes away
  useEffect(() => {
    if (inline) setAside(null);
  }, [inline]);

  const onNavigated = () => {
    setAside(null);
    if (narrow) setExpanded(false);
  };

  const link = (item: NavItem, className: string, content: ReactNode) => {
    const on = active(item.route);
    const reload = !!item.reload || (!!item.route && reloadRoutes.has(item.route));
    const props: LinkProps = {
      href: item.route ?? '#',
      className: cx(className, on && 'kl-active', item.disabled && 'kl-is-disabled'),
      'aria-current': on ? 'page' : undefined,
      'aria-disabled': item.disabled || undefined,
      children: content,
      onClick: (e) => {
        if (item.disabled) {
          e.preventDefault();
          return;
        }
        if (onNavigate && item.route && !reload) {
          e.preventDefault();
          onNavigate(item.route);
        }
        onNavigated();
      },
    };
    return renderLink && !reload ? renderLink(props, item) : <a {...props} />;
  };

  // current page breadcrumb: Home › section › group(s) › menu item
  const breadcrumb = useMemo(() => {
    const start: BreadcrumbItem = { label: t.appShell.home, route: brand.href ?? '/', icon: 'house' };
    const path = menuPath(nav, active);
    const end = path[path.length - 1];
    return {
      items: !end || end.route === start.route ? [start] : [start, ...path],
      link: (route: string, content: ReactNode, className: string) => link({ label: '', route }, className, content),
      variant: breadcrumbTemplate,
    };
    // `link` lê aoNavegar/renderLink do render atual
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nav, active, brand.href, onNavigate, renderLink, breadcrumbTemplate, reloadRoutes, t]);

  /** Children of a group opened downward (any depth). */
  const renderChildren = (items: NavItem[], parentKey: string): ReactNode =>
    items.map((child) => {
      if (!child.children?.length) {
        return (
          <Fragment key={child.label}>
            {link(
              child,
              'kl-nav-sub',
              <>
                <span className="kl-nav-sub-icon">
                  <Icon icon={child.icon ?? 'chevron-right'} />
                </span>
                <span className="kl-nav-sub-text">{child.label}</span>
              </>,
            )}
          </Fragment>
        );
      }
      const key = `${parentKey}›${child.label}`;
      const open = openSubs.has(key);
      return (
        <div key={child.label} className={cx('kl-nav-sub-group', open && 'kl-sub-open', activeGroup(child) && 'kl-has-active')}>
          <button
            type="button"
            className={cx('kl-nav-sub kl-nav-sub-parent', child.disabled && 'kl-is-disabled')}
            disabled={child.disabled}
            aria-expanded={open}
            onClick={() => toggleGroup(key)}
          >
            <span className="kl-nav-sub-icon">
              <Icon icon={child.icon ?? 'folder'} />
            </span>
            <span className="kl-nav-sub-text">{child.label}</span>
            <Icon icon="chevron-down" className="kl-nav-ch kl-nav-ch--rotate" />
          </button>
          {open && (
            <div className="kl-nav-sub-grandchildren" role="group" aria-label={child.label}>
              {renderChildren(child.children, key)}
            </div>
          )}
        </div>
      );
    });

  const searchItems = useMemo(() => flatten(nav), [nav]);
  const itemAside = useMemo(() => {
    for (const s of nav) for (const i of s.items) if (i.label === aside && i.children) return i;
    return null;
  }, [nav, aside]);

  const unread = notifications?.filter((n) => n.unread).length ?? 0;
  const hasDev = devMenu.length > 0;
  const currentDensity = DENSITIES.find((d) => d.value === prefs?.density) ?? DENSITIES[1];

  const toggleMenu = (m: Exclude<Menu, null>) => setMenu((current) => (current === m ? null : m));
  const select = (fn?: (id: string) => void) => (id: string) => {
    setMenu(null);
    fn?.(id);
  };

  const avatar = user && (
    <Avatar className="kl-avatar-top" tone="dark" size="1.875rem" name={user.name} photo={user.photo} initials={user.initials} />
  );

  const userHeader = user && (
    <div className="kl-tb-menu-head">
      {avatar}
      <div className="kl-tb-menu-head-text">
        <div className="kl-profile-name" title={user.name}>{user.name}</div>
        {user.role && <div className="kl-profile-role" title={user.role}>{user.role}</div>}
      </div>
    </div>
  );

  const densityMenu = prefs && (
    <>
      {DENSITIES.map((d) => (
        <button
          key={d.value}
          type="button"
          className={cx('kl-tb-menu-item', prefs.density === d.value && 'kl-active')}
          aria-pressed={prefs.density === d.value}
          onClick={() => prefs.setDensity(d.value)}
        >
          <Icon icon={d.icon} />
          <span>{t.appShell[d.value]}</span>
          {prefs.density === d.value && <Icon icon="check" className="kl-tb-menu-check" />}
        </button>
      ))}
    </>
  );

  const defaultSearch =
    search === undefined ? (
      <CommandSearch placeholder={searchPlaceholder} menuItems={searchItems} onNavigate={onNavigate} onSearch={onSearch} />
    ) : (
      search || null
    );

  return (
    <div className="kl-shell">
      <div className={cx('kl-layout', expanded && 'kl-sidebar-expanded', narrow && 'kl-vp-narrow', mobile && 'kl-vp-mobile')}>
        <a
          className="kl-skip-link"
          href={`#${contentId}`}
          onClick={(e) => {
            e.preventDefault();
            contentRef.current?.focus();
          }}
        >
          {t.appShell.skipContent}
        </a>
        {narrow && expanded && <div className="kl-sidebar-backdrop" aria-hidden="true" onClick={() => setExpanded(false)} />}

        {/* ===== SIDEBAR ===== */}
        <aside className="kl-sidebar" ref={sidebarRef}>
          {environment?.label && (
            <div className="kl-env" data-sev={environment.severity ?? 'warning'} title={environment.label}>
              <span className="kl-sr">{t.appShell.environmentSr}</span>
              <span className="kl-env-full">{environment.label}</span>
              <span className="kl-env-abbr" aria-hidden="true">
                {environment.initials ?? environment.label.slice(0, 3)}
              </span>
            </div>
          )}
          <div className="kl-sidebar-head">
            <a
              className="kl-brand-logo"
              href={brand.href ?? '/'}
              aria-label={brand.name}
              onClick={(e) => {
                if (onNavigate && !brand.reload) {
                  e.preventDefault();
                  onNavigate(brand.href ?? '/');
                }
              }}
            >
              {brand.logo && logoOk ? (
                <img className="kl-brand-img" src={brand.logo} alt="" onError={() => setLogoOk(false)} />
              ) : (
                <Icon icon="shield" />
              )}
            </a>
            <span className="kl-brand-name">
              <b>{brand.name}</b>
              {brand.subtitle && <span>{brand.subtitle}</span>}
            </span>
            <Tooltip text={expanded ? t.appShell.collapseMenu : t.appShell.expandMenu}>
              <button
                type="button"
                className="kl-ham"
                onClick={toggleSidebar}
                aria-label={expanded ? t.appShell.collapseMenu : t.appShell.expandMenu}
                aria-expanded={expanded}
              >
                <Icon icon="chevrons-left" />
              </button>
            </Tooltip>
          </div>

          <div className="kl-sidebar-divline" />

          <nav className="kl-sidebar-nav" aria-label={t.common.mainMenu} onScroll={!expanded && aside ? closeAside : undefined}>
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
                      <Tooltip key={item.label} text={expanded ? undefined : item.label} position="right" delay={150}>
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
                      inline ? (
                        <div
                          key={item.label}
                          className={cx('kl-nav-group', openSubs.has(item.label) && 'kl-group-open', activeGroup(item) && 'kl-has-active')}
                        >
                          <button
                            type="button"
                            className={cx('kl-nav-item kl-nav-parent', item.disabled && 'kl-is-disabled')}
                            disabled={item.disabled}
                            aria-expanded={openSubs.has(item.label)}
                            onClick={() => toggleGroup(item.label)}
                          >
                            <span className="kl-nav-tile">
                              <Icon icon={item.icon ?? 'folder'} />
                            </span>
                            <span className="kl-nav-text">{item.label}</span>
                            <Icon icon="chevron-down" className="kl-nav-ch kl-nav-ch--rotate" />
                          </button>
                          {openSubs.has(item.label) && (
                            <div className="kl-nav-children" role="group" aria-label={item.label}>
                              {renderChildren(item.children, item.label)}
                            </div>
                          )}
                        </div>
                      ) : (
                      <div
                        key={item.label}
                        className={cx('kl-nav-group', aside === item.label && 'kl-aside-on', activeGroup(item) && 'kl-has-active')}
                      >
                        <button
                          type="button"
                          className={cx('kl-nav-item kl-nav-parent', item.disabled && 'kl-is-disabled')}
                          disabled={item.disabled}
                          aria-expanded={aside === item.label}
                          onClick={(e) => {
                            setTopAside(e.currentTarget.getBoundingClientRect().top);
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

          {(sidebarFooter || version) && (
            <div className="kl-sidebar-foot">
              <div className="kl-sidebar-divline" />
              {sidebarFooter && <div className="kl-sidebar-footer">{sidebarFooter}</div>}
              {version && (
                <span className="kl-version">
                  <span className="kl-sr">{t.appShell.versionSr}</span>
                  {version}
                </span>
              )}
            </div>
          )}
        </aside>

        {/* ===== SUBMENU PANEL ===== */}
        {itemAside && (
          <div
            className={cx('kl-sidebar-aside', !expanded && 'kl-aside--floating')}
            ref={asideRef}
            role="region"
            aria-label={interpolate(t.appShell.submenu, { name: itemAside.label })}
            style={!expanded ? ({ '--aside-topo': `${Math.max(8, Math.min(topAside, window.innerHeight - 320))}px` } as CSSProperties) : undefined}
          >
            <div className="kl-aside-head">
              <span className="kl-aside-icon">
                <Icon icon={itemAside.icon ?? 'folder'} />
              </span>
              <span className="kl-aside-title">{itemAside.label}</span>
              <button type="button" className="kl-aside-x" aria-label={t.appShell.closeSubmenu} title={t.common.close} onClick={() => setAside(null)}>
                <Icon icon="x" />
              </button>
            </div>
            <div className="kl-aside-body">
              {itemAside.children!.map((child) => {
                if (!child.children?.length) {
                  return (
                    <Fragment key={child.label}>
                      {link(
                        child,
                        'kl-nav-sub',
                        <>
                          <span className="kl-nav-sub-icon">
                            <Icon icon={child.icon ?? 'chevron-right'} />
                          </span>
                          <span className="kl-nav-sub-text">{child.label}</span>
                        </>,
                      )}
                    </Fragment>
                  );
                }
                const key = `${itemAside.label}›${child.label}`;
                const open = openSubs.has(key) || activeGroup(child);
                return (
                  <div key={child.label} className={cx('kl-nav-sub-group', open && 'kl-sub-open', activeGroup(child) && 'kl-has-active')}>
                    <button
                      type="button"
                      className={cx('kl-nav-sub kl-nav-sub-parent', child.disabled && 'kl-is-disabled')}
                      disabled={child.disabled}
                      aria-expanded={open}
                      onClick={() =>
                        setOpenSubs((s) => {
                          const n = new Set(s);
                          if (n.has(key)) n.delete(key);
                          else n.add(key);
                          return n;
                        })
                      }
                    >
                      <span className="kl-nav-sub-icon">
                        <Icon icon={child.icon ?? 'folder'} />
                      </span>
                      <span className="kl-nav-sub-text">{child.label}</span>
                      <Icon icon={open ? 'chevron-up' : 'chevron-down'} className="kl-nav-ch" />
                    </button>
                    {open && (
                      <div className="kl-nav-sub-grandchildren" role="group" aria-label={child.label}>
                        {child.children.map((grandchild) => (
                          <Fragment key={grandchild.label}>
                            {link(
                              grandchild,
                              'kl-nav-sub kl-nav-sub-grandchild',
                              <>
                                <span className="kl-nav-sub-icon">
                                  <Icon icon={grandchild.icon ?? 'chevron-right'} />
                                </span>
                                <span className="kl-nav-sub-text">{grandchild.label}</span>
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
            {mobile && (
              <button type="button" className="kl-tb-icon" onClick={toggleSidebar} aria-label={t.appShell.openMenu} aria-expanded={expanded}>
                <Icon icon="menu" />
              </button>
            )}
            {!expanded && (
              <span className="kl-tb-system">
                <b>{brand.name}</b>
                {brand.subtitle && <span>{brand.subtitle}</span>}
              </span>
            )}

            {context && <div className="kl-tb-context">{context}</div>}

            {!mobile && defaultSearch}

            <div className="kl-tb-right" ref={rightRef}>
              {!mobile && (
                <>
                  {topbarExtras}
                  {prefs && (
                    <div className="kl-tb-menu-wrap">
                      <Tooltip text={interpolate(t.appShell.currentDensity, { name: t.appShell[currentDensity.value] })}>
                        <button
                          type="button"
                          className={cx('kl-tb-icon', menu === 'densidade' && 'kl-menu-open')}
                          aria-expanded={menu === 'densidade'}
                          aria-label={interpolate(t.appShell.currentDensity, { name: t.appShell[currentDensity.value] })}
                          onClick={() => toggleMenu('densidade')}
                        >
                          <Icon icon={currentDensity.icon} />
                        </button>
                      </Tooltip>
                      {menu === 'densidade' && (
                        <div className="kl-tb-menu" role="group" aria-label={t.appShell.density}>
                          <div className="kl-tb-menu-title">{t.appShell.density}</div>
                          {densityMenu}
                        </div>
                      )}
                    </div>
                  )}

                  {hasDev && (
                    <div className="kl-tb-menu-wrap">
                      <Tooltip text={t.appShell.development}>
                        <button
                          type="button"
                          className={cx('kl-tb-icon', menu === 'dev' && 'kl-menu-open')}
                          aria-expanded={menu === 'dev'}
                          aria-label={t.appShell.development}
                          onClick={() => toggleMenu('dev')}
                        >
                          <Icon icon="code" />
                        </button>
                      </Tooltip>
                      {menu === 'dev' && (
                        <div className="kl-tb-menu" role="group" aria-label={t.appShell.development}>
                          <MenuItems items={devMenu} onSelect={select(onDevMenuSelect)} />
                        </div>
                      )}
                    </div>
                  )}

                  {prefs && (
                    <Tooltip text={prefs.dark ? t.common.lightTheme : t.common.darkTheme}>
                      <button
                        type="button"
                        className="kl-tb-icon"
                        aria-label={prefs.dark ? t.common.lightTheme : t.common.darkTheme}
                        onClick={prefs.toggleTheme}
                      >
                        <Icon icon={prefs.dark ? 'sun' : 'moon'} />
                      </button>
                    </Tooltip>
                  )}
                </>
              )}

              {/* language: only with the `languages` prop; also shows on mobile */}
              {languages && languages.length > 1 && <LanguagePicker languages={languages} appearance="icon" />}

              {notifications && (
                <div className="kl-tb-menu-wrap">
                  <Tooltip text={t.appShell.notifications}>
                    <button
                      type="button"
                      className={cx('kl-tb-icon kl-tb-bell', menu === 'sino' && 'kl-menu-open')}
                      aria-expanded={menu === 'sino'}
                      aria-label={unread ? pluralize(language, unread, t.appShell.unread) : t.appShell.notifications}
                      onClick={() => toggleMenu('sino')}
                    >
                      <Icon icon="bell" />
                      {unread > 0 && <span className="kl-bell-dot" aria-hidden="true" />}
                    </button>
                  </Tooltip>
                  {menu === 'sino' && (
                    <div className="kl-tb-menu kl-tb-menu-notif" role="group" aria-label={t.appShell.notifications}>
                      <div className="kl-tb-menu-title">
                        <span>{t.appShell.notifications}</span>
                        {unread > 0 && <span className="kl-notif-count">{interpolate(t.appShell.unreadShort, { n: unread })}</span>}
                      </div>
                      {notifications.length ? (
                        notifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            className={cx('kl-tb-menu-item kl-notif-item', n.unread && 'kl-unread')}
                            onClick={() => select(onNotificationSelect)(n.id)}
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
                          {t.appShell.noNotifications}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {user &&
                (!mobile ? (
                  <>
                    <span className="kl-tb-divider" />
                    <div className="kl-tb-menu-wrap">
                      <button
                        type="button"
                        className={cx('kl-profile', !userMenu.length && 'kl-no-menu')}
                        aria-expanded={userMenu.length ? menu === 'user' : undefined}
                        aria-label={interpolate(t.appShell.user, { name: user.name })}
                        onClick={() => userMenu.length && toggleMenu('user')}
                      >
                        {avatar}
                        <div className="kl-profile-info">
                          <div className="kl-profile-name" title={user.name}>{user.name}</div>
                          {user.role && <div className="kl-profile-role" title={user.role}>{user.role}</div>}
                        </div>
                        {userMenu.length > 0 && (
                          <Icon icon="chevron-down" className={cx('kl-profile-caret', menu === 'user' && 'kl-caret-open')} />
                        )}
                      </button>
                      {menu === 'user' && (
                        <div className="kl-tb-menu kl-tb-menu-user" role="group" aria-label={t.appShell.userMenu}>
                          {userHeader}
                          <MenuItems items={userMenu} onSelect={select(onUserMenuSelect)} />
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
                      aria-label={interpolate(t.appShell.accountOf, { name: user.name })}
                      onClick={() => toggleMenu('compact')}
                    >
                      {avatar}
                    </button>
                    {menu === 'compact' && (
                      <div className="kl-tb-menu kl-tb-menu-compact" role="group" aria-label={t.appShell.accountPreferences}>
                        {userHeader}
                        {onSearch && (
                          <div className="kl-cmd-search" role="search">
                            <Icon icon="search" />
                            <input
                              type="search"
                              className="kl-cmd-search-input"
                              placeholder={searchPlaceholder}
                              aria-label={t.appShell.globalSearch}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  onSearch(e.currentTarget.value.trim());
                                  setMenu(null);
                                }
                              }}
                            />
                          </div>
                        )}
                        {prefs && (
                          <>
                            <div className="kl-tb-menu-title">{t.appShell.appearance}</div>
                            <button type="button" className="kl-tb-menu-item" onClick={prefs.toggleTheme}>
                              <Icon icon={prefs.dark ? 'sun' : 'moon'} />
                              <span>{prefs.dark ? t.common.lightTheme : t.common.darkTheme}</span>
                            </button>
                          </>
                        )}
                        {hasDev && (
                          <>
                            <div className="kl-tb-menu-title">{t.appShell.development}</div>
                            <MenuItems items={devMenu} onSelect={select(onDevMenuSelect)} />
                          </>
                        )}
                        {prefs && (
                          <>
                            <div className="kl-tb-menu-title">{t.appShell.density}</div>
                            {densityMenu}
                          </>
                        )}
                        {userMenu.length > 0 && (
                          <>
                            <div className="kl-tb-menu-ln" aria-hidden="true" />
                            <MenuItems items={userMenu} onSelect={select(onUserMenuSelect)} />
                          </>
                        )}
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </header>

          <main className="kl-content" id={contentId} ref={contentRef} tabIndex={-1}>
            <div className="kl-content-inner">
              <BreadcrumbProvider value={breadcrumb}>{children}</BreadcrumbProvider>
            </div>
          </main>
          {footerNode && <footer className="kl-footer" ref={footerRef}>{footerNode}</footer>}
        </div>
      </div>
    </div>
  );
}
