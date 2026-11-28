import { useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import { Dialog } from '../Dialog/Dialog';
import type { Brand, LinkProps } from '../AppShell/AppShell';
import { useOptionalPreferences } from '../Preferences/Preferences';
import { ProvedorTrilha } from '../Breadcrumb/Breadcrumb';
import { ProvedorLinkSite, useLinkSite } from './siteLink';
import './SiteShell.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export interface SiteNavItem {
  label: string;
  route: string;
}

export interface SiteShellProps {
  brand: Brand;
  /** Itens do menu horizontal (no celular, vão para o painel do botão Menu). */
  nav: SiteNavItem[];
  /**
   * Rota atual: marca o item ativo (`/blog` também vale para `/blog/post`; vence a rota mais
   * longa). A página inicial (o `href` da marca) só é marcada nela mesma.
   */
  currentRoute?: string;
  /** Navegação do roteador do app. Ctrl+clique e o botão do meio continuam abrindo em nova aba. */
  onNavigate?: (rota: string) => void;
  /** Link do roteador (ex.: o `Link` do React Router); recebe `href`, `className`, `onClick` e `children`. */
  renderLink?: (props: LinkProps) => ReactNode;
  /** À direita do menu (ex.: "Entrar" e "Criar conta"). No celular, também vão para o painel. */
  actions?: ReactNode;
  /** Botão de tema claro/escuro (precisa do `UiProvider`). Padrão: `true`. */
  toggleTheme?: boolean;
  /** Barra marinha fina acima do cabeçalho (novidade, telefone, e-mail). Some no celular a parte da direita. */
  warning?: ReactNode;
  /** À direita da barra de aviso (ex.: telefone e e-mail). */
  sidebarNotice?: ReactNode;
  /** Normalmente um `SiteFooter`. */
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

const ID_CONTEUDO = 'kl-site-content';

/** A página inicial (`/` ou o `href` da marca) só vale para ela mesma: `/termos` não marca "Home". */
function combina(rota: string, atual: string, inicio: string) {
  return atual === rota || (rota !== '/' && rota !== inicio && atual.startsWith(`${rota}/`));
}

/** Item ativo: o de rota mais longa que combina (com `/site` e `/site/produtos`, a página de produtos marca só o segundo). */
function rotaAtiva(nav: SiteNavItem[], atual: string | undefined, inicio: string) {
  if (!atual) return undefined;
  return nav
    .map((i) => i.route)
    .filter((r) => combina(r, atual, inicio))
    .sort((a, b) => b.length - a.length)[0];
}

/**
 * Moldura de site público: cabeçalho fixo com marca, menu horizontal e ações,
 * conteúdo e rodapé. Para sistemas internos, use a `AppShell`.
 */
export function SiteShell({ brand: marca, nav, currentRoute: rotaAtual, onNavigate: aoNavegar, renderLink, actions: acoes, toggleTheme: alternarTema = true, warning: aviso, sidebarNotice: avisoLateral, footer: rodape, children, className }: SiteShellProps) {
  const [menuAberto, setMenuAberto] = useState(false);
  return (
    <ProvedorLinkSite value={{ onNavigate: aoNavegar, renderLink, aoNavegou: () => setMenuAberto(false) }}>
      <Moldura
        brand={marca}
        nav={nav}
        currentRoute={rotaAtual}
        actions={acoes}
        toggleTheme={alternarTema}
        warning={aviso}
        sidebarNotice={avisoLateral}
        footer={rodape}
        menuAberto={menuAberto}
        setMenuAberto={setMenuAberto}
        className={className}
      >
        {children}
      </Moldura>
    </ProvedorLinkSite>
  );
}

interface MolduraProps extends Omit<SiteShellProps, 'onNavigate' | 'renderLink'> {
  menuAberto: boolean;
  setMenuAberto: (aberto: boolean) => void;
}

function Moldura({ brand: marca, nav, currentRoute: rotaAtual, actions: acoes, toggleTheme: alternarTema, warning: aviso, sidebarNotice: avisoLateral, footer: rodape, menuAberto, setMenuAberto, children, className }: MolduraProps) {
  const t = useMessages();
  const link = useLinkSite();
  const prefs = useOptionalPreferences();
  const [logoOk, setLogoOk] = useState(true);
  const ativa = rotaAtiva(nav, rotaAtual, marca.href ?? '/');
  const itensMenu = (classe: string) =>
    nav.map((item) => (
      <li key={item.route}>{link(item.route, item.label, cx(classe, item.route === ativa && 'is-ativo'), { atual: item.route === ativa })}</li>
    ));
  const botaoTema =
    alternarTema && prefs ? (
      <button
        type="button"
        className="kl-site-theme"
        onClick={prefs.toggleTheme}
        aria-label={prefs.dark ? t.comum.usarTemaClaro : t.comum.usarTemaEscuro}
        title={prefs.dark ? t.comum.temaClaro : t.comum.temaEscuro}
      >
        <Icon icon={prefs.dark ? 'sun' : 'moon'} />
      </button>
    ) : null;

  return (
    <ProvedorTrilha value={{ items: [], link: (rota, conteudo, classe) => link(rota, conteudo, classe) }}>
      <div className={cx('kl-site', className)}>
        <a className="kl-site-skip" href={`#${ID_CONTEUDO}`}>
          {t.estrutura.pularConteudo}
        </a>
        {aviso && (
          <div className="kl-site-warning">
            <div className="kl-site-warning-in">
              <div className="kl-site-warning-text">{aviso}</div>
              {avisoLateral && <div className="kl-site-warning-side">{avisoLateral}</div>}
            </div>
          </div>
        )}
        <header className="kl-site-top">
          <div className="kl-site-top-in">
            {link(
              marca.href ?? '/',
              <>
                {marca.logo && logoOk ? (
                  <img className="kl-site-logo" src={marca.logo} alt="" onError={() => setLogoOk(false)} />
                ) : (
                  <span className="kl-site-logo kl-site-logo--letter" aria-hidden="true">
                    {marca.name.slice(0, 1)}
                  </span>
                )}
                <span className="kl-site-brand-text">
                  <span className="kl-site-brand-name">
                    {marca.name}
                    <span className="kl-site-brand-dot">.</span>
                  </span>
                  {marca.subtitle && <span className="kl-site-brand-sub">{marca.subtitle}</span>}
                </span>
              </>,
              'kl-site-brand',
              { label: interpolate(t.site.paginaInicial, { nome: marca.name }) },
            )}
            <nav className="kl-site-nav" aria-label={t.comum.menuPrincipal}>
              <ul>{itensMenu('kl-site-nav-item')}</ul>
            </nav>
            <div className="kl-site-actions">
              {botaoTema}
              {acoes && <div className="kl-site-actions-extra">{acoes}</div>}
              <button type="button" className="kl-site-menu" aria-label={t.site.abrirMenu} aria-expanded={menuAberto} onClick={() => setMenuAberto(true)}>
                <Icon icon="menu" />
              </button>
            </div>
          </div>
        </header>

        <Dialog open={menuAberto} onClose={() => setMenuAberto(false)} title={marca.name} appearance="side" size="small">
          <nav aria-label={t.comum.menuPrincipal}>
            <ul className="kl-site-drawer">{itensMenu('kl-site-drawer-item')}</ul>
          </nav>
          {acoes && <div className="kl-site-drawer-actions">{acoes}</div>}
        </Dialog>

        <main className="kl-site-main" id={ID_CONTEUDO} tabIndex={-1}>
          {children}
        </main>
        {rodape}
      </div>
    </ProvedorTrilha>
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
  /** Nome em destaque na primeira coluna. */
  name: string;
  description?: ReactNode;
  columns?: FooterColumn[];
  /** Abaixo da descrição (ex.: um `Newsletter appearance="row"`). A coluna da marca fica mais larga. */
  extra?: ReactNode;
  /** Linha de baixo (ex.: "© 2026 Empresa"). */
  copyright?: ReactNode;
  /** À direita da linha de baixo (ex.: links das redes sociais). */
  social?: FooterLink[];
  className?: string;
}

/** Rodapé marinho do site: marca, colunas de links e a linha de direitos. */
export function SiteFooter({ name: nome, description: descricao, columns: colunas = [], extra, copyright, social: redes = [], className }: SiteFooterProps) {
  const t = useMessages();
  const link = useLinkSite();
  return (
    <footer className={cx('kl-site-footer', className)}>
      <div className="kl-site-footer-in">
        <div className={cx('kl-site-footer-brand', !!extra && 'kl-site-footer-brand--wide')}>
          <div className="kl-site-footer-name">
            {nome}
            <span className="kl-site-brand-dot">.</span>
          </div>
          {descricao && <p className="kl-site-footer-desc">{descricao}</p>}
          {extra}
        </div>
        {colunas.map((c) => (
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
      {(copyright || redes.length > 0) && (
        <div className="kl-site-footer-base">
          <span>{copyright}</span>
          {redes.length > 0 && (
            <ul className="kl-site-footer-social" aria-label={t.site.redesSociais}>
              {redes.map((r) => (
                <li key={r.label}>{link(r.route, r.label, 'kl-site-footer-link')}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </footer>
  );
}
