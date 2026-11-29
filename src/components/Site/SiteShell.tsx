import { useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import { Dialog } from '../Dialog/Dialog';
import type { Brand, LinkProps } from '../AppShell/AppShell';
import { useOptionalPreferences } from '../Preferences/Preferences';
import { BreadcrumbProvider } from '../Breadcrumb/Breadcrumb';
import { SiteLinkProvider, useLinkSite } from './siteLink';
import './SiteShell.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export interface SiteNavItem {
  label: string;
  route: string;
}

export interface SiteShellProps {
  brand: Brand;
  /** Items of the horizontal menu (on phones, they go to the Menu button's panel). */
  nav: SiteNavItem[];
  /**
   * Current route: marks the active item (`/blog` also matches `/blog/post`; the longest route wins). The
   * home page (the brand's `href`) is only marked on itself.
   */
  currentRoute?: string;
  /** The app router's navigation. Ctrl+click and the middle button still open in a new tab. */
  onNavigate?: (route: string) => void;
  /** Router link (e.g. React Router's `Link`); receives `href`, `className`, `onClick` and `children`. */
  renderLink?: (props: LinkProps) => ReactNode;
  /** To the right of the menu (e.g. "Entrar" and "Criar conta"). On phones, they also go to the panel. */
  actions?: ReactNode;
  /** Light/dark theme button (needs `UiProvider`). Default: `true`. */
  toggleTheme?: boolean;
  /** Thin navy bar above the header (news, phone, email). On phones the right part disappears. */
  warning?: ReactNode;
  /** To the right of the notice bar (e.g. phone and email). */
  sidebarNotice?: ReactNode;
  /** Usually a `SiteFooter`. */
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

const CONTENT_ID = 'kl-site-content';

/** The home page (`/` or the brand's `href`) only matches itself: `/termos` doesn't mark "Home". */
function matches(route: string, current: string, start: string) {
  return current === route || (route !== '/' && route !== start && current.startsWith(`${route}/`));
}

/** Active item: the one with the longest matching route (with `/site` and `/site/produtos`, the products page marks only the second). */
function activeRoute(nav: SiteNavItem[], current: string | undefined, start: string) {
  if (!current) return undefined;
  return nav
    .map((i) => i.route)
    .filter((r) => matches(r, current, start))
    .sort((a, b) => b.length - a.length)[0];
}

/**
 * Public website frame: fixed header with brand, horizontal menu and actions,
 * content and footer. For internal systems, use `AppShell`.
 */
export function SiteShell({ brand, nav, currentRoute, onNavigate, renderLink, actions, toggleTheme: toggleTheme = true, warning, sidebarNotice, footer, children, className }: SiteShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <SiteLinkProvider value={{ onNavigate, renderLink, onNavigated: () => setMenuOpen(false) }}>
      <Frame
        brand={brand}
        nav={nav}
        currentRoute={currentRoute}
        actions={actions}
        toggleTheme={toggleTheme}
        warning={warning}
        sidebarNotice={sidebarNotice}
        footer={footer}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        className={className}
      >
        {children}
      </Frame>
    </SiteLinkProvider>
  );
}

interface FrameProps extends Omit<SiteShellProps, 'onNavigate' | 'renderLink'> {
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
}

function Frame({ brand, nav, currentRoute, actions, toggleTheme, warning, sidebarNotice, footer, menuOpen, setMenuOpen, children, className }: FrameProps) {
  const t = useMessages();
  const link = useLinkSite();
  const prefs = useOptionalPreferences();
  const [logoOk, setLogoOk] = useState(true);
  const active = activeRoute(nav, currentRoute, brand.href ?? '/');
  const menuItems = (cls: string) =>
    nav.map((item) => (
      <li key={item.route}>{link(item.route, item.label, cx(cls, item.route === active && 'is-active'), { current: item.route === active })}</li>
    ));
  const themeButton =
    toggleTheme && prefs ? (
      <button
        type="button"
        className="kl-site-theme"
        onClick={prefs.toggleTheme}
        aria-label={prefs.dark ? t.common.useLightTheme : t.common.useDarkTheme}
        title={prefs.dark ? t.common.lightTheme : t.common.darkTheme}
      >
        <Icon icon={prefs.dark ? 'sun' : 'moon'} />
      </button>
    ) : null;

  return (
    <BreadcrumbProvider value={{ items: [], link: (route, content, cls) => link(route, content, cls) }}>
      <div className={cx('kl-site', className)}>
        <a className="kl-site-skip" href={`#${CONTENT_ID}`}>
          {t.appShell.skipContent}
        </a>
        {warning && (
          <div className="kl-site-warning">
            <div className="kl-site-warning-in">
              <div className="kl-site-warning-text">{warning}</div>
              {sidebarNotice && <div className="kl-site-warning-side">{sidebarNotice}</div>}
            </div>
          </div>
        )}
        <header className="kl-site-top">
          <div className="kl-site-top-in">
            {link(
              brand.href ?? '/',
              <>
                {brand.logo && logoOk ? (
                  <img className="kl-site-logo" src={brand.logo} alt="" onError={() => setLogoOk(false)} />
                ) : (
                  <span className="kl-site-logo kl-site-logo--letter" aria-hidden="true">
                    {brand.name.slice(0, 1)}
                  </span>
                )}
                <span className="kl-site-brand-text">
                  <span className="kl-site-brand-name">
                    {brand.name}
                    <span className="kl-site-brand-dot">.</span>
                  </span>
                  {brand.subtitle && <span className="kl-site-brand-sub">{brand.subtitle}</span>}
                </span>
              </>,
              'kl-site-brand',
              { label: interpolate(t.site.homePage, { name: brand.name }) },
            )}
            <nav className="kl-site-nav" aria-label={t.common.mainMenu}>
              <ul>{menuItems('kl-site-nav-item')}</ul>
            </nav>
            <div className="kl-site-actions">
              {themeButton}
              {actions && <div className="kl-site-actions-extra">{actions}</div>}
              <button type="button" className="kl-site-menu" aria-label={t.site.openMenu} aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
                <Icon icon="menu" />
              </button>
            </div>
          </div>
        </header>

        <Dialog open={menuOpen} onClose={() => setMenuOpen(false)} title={brand.name} appearance="side" size="small">
          <nav aria-label={t.common.mainMenu}>
            <ul className="kl-site-drawer">{menuItems('kl-site-drawer-item')}</ul>
          </nav>
          {actions && <div className="kl-site-drawer-actions">{actions}</div>}
        </Dialog>

        <main className="kl-site-main" id={CONTENT_ID} tabIndex={-1}>
          {children}
        </main>
        {footer}
      </div>
    </BreadcrumbProvider>
  );
}

export interface FooterLink {
  label: string;
  route: string;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export interface SiteFooterProps {
  /** Highlighted name in the first column. */
  name: string;
  description?: ReactNode;
  columns?: FooterColumn[];
  /** Below the description (e.g. a `Newsletter appearance="row"`). The brand column gets wider. */
  extra?: ReactNode;
  /** Bottom line (e.g. "© 2026 Empresa"). */
  copyright?: ReactNode;
  /** To the right of the bottom line (e.g. social media links). */
  social?: FooterLink[];
  className?: string;
}

/** Navy site footer: brand, link columns and the rights line. */
export function SiteFooter({ name, description, columns: columns = [], extra, copyright, social: social = [], className }: SiteFooterProps) {
  const t = useMessages();
  const link = useLinkSite();
  return (
    <footer className={cx('kl-site-footer', className)}>
      <div className="kl-site-footer-in">
        <div className={cx('kl-site-footer-brand', !!extra && 'kl-site-footer-brand--wide')}>
          <div className="kl-site-footer-name">
            {name}
            <span className="kl-site-brand-dot">.</span>
          </div>
          {description && <p className="kl-site-footer-desc">{description}</p>}
          {extra}
        </div>
        {columns.map((c) => (
          <nav key={c.title} className="kl-site-footer-col" aria-label={c.title}>
            <div className="kl-site-footer-title">{c.title}</div>
            <ul>
              {c.links.map((l) => (
                <li key={`${l.route}-${l.label}`}>{link(l.route, l.label, 'kl-site-footer-link')}</li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      {(copyright || social.length > 0) && (
        <div className="kl-site-footer-base">
          <span>{copyright}</span>
          {social.length > 0 && (
            <ul className="kl-site-footer-social" aria-label={t.site.socialMedia}>
              {social.map((r) => (
                <li key={r.label}>{link(r.route, r.label, 'kl-site-footer-link')}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </footer>
  );
}
