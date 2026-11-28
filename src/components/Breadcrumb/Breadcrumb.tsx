import { createContext, Fragment, useContext, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import './Breadcrumb.css';
import { useMessages } from '../../i18n/context';

/** A breadcrumb step. Without `route`, it shows as text (menu group). */
export interface BreadcrumbItem {
  label: string;
  route?: string;
  icon?: IconProp;
}

/** Built-in separators, or any React node (e.g. `'|'` or an icon). */
export type BreadcrumbSeparator = 'chevron' | 'bar' | 'double' | 'arrow' | 'tilde' | 'dot' | ReactNode;

/** Breadcrumb appearance — can apply to the whole system (`AppShell.breadcrumbTemplate`). */
export interface BreadcrumbStyle {
  /** Default: `chevron` (›). */
  separator?: BreadcrumbSeparator;
  /** Icons: only on Home (default), on every step that has one, or none. */
  icons?: 'start' | 'all' | 'none';
  /** `simple` (default) · `background` = strip with a soft background. */
  appearance?: 'simple' | 'background';
}

interface CtxTrilha {
  /** Path of the current page, computed from the menu (already with "Home"). */
  items: BreadcrumbItem[];
  /** Renders a link through the same path as the menu links (renderLink/onNavigate). */
  link: (rota: string, conteudo: ReactNode, className: string) => ReactNode;
  /** System default style. */
  variant?: BreadcrumbStyle;
}

const TrilhaCtx = createContext<CtxTrilha | null>(null);
export const ProvedorTrilha = TrilhaCtx.Provider;

/** Path computed by `AppShell` for the current route (empty outside it). */
export function useBreadcrumb(): BreadcrumbItem[] {
  return useContext(TrilhaCtx)?.items ?? [];
}

interface NoMenu {
  label: string;
  route?: string;
  icon?: IconProp;
  children?: NoMenu[];
}

/**
 * Path in the menu to the current route's item: section › group(s) › item. The
 * item with the longest matching route wins (on `/pedidos/new`, "Novo pedido"
 * wins over "Pedidos").
 */
export function menuPath(
  secoes: { label?: string; items: NoMenu[] }[],
  ativo: (rota?: string) => boolean,
): BreadcrumbItem[] {
  let melhor: BreadcrumbItem[] = [];
  let tamanho = -1;
  const visitar = (itens: NoMenu[], pais: BreadcrumbItem[]) => {
    for (const item of itens) {
      if (item.route && ativo(item.route) && item.route.length > tamanho) {
        melhor = [...pais, { label: item.label, route: item.route, icon: item.icon }];
        tamanho = item.route.length;
      }
      if (item.children) visitar(item.children, [...pais, { label: item.label, icon: item.icon }]);
    }
  };
  for (const s of secoes) visitar(s.items, s.label ? [{ label: s.label }] : []);
  return melhor;
}

const SEPARADORES: Record<string, ReactNode> = {
  chevron: <Icon icon="chevron-right" />,
  bar: '/',
  double: '»',
  arrow: <Icon icon="arrow-right" />,
  tilde: '~',
  dot: '•',
};

export interface BreadcrumbProps extends BreadcrumbStyle {
  /** Explicit steps. Without the prop, uses the path computed by `AppShell`. */
  items?: BreadcrumbItem[];
  /** Steps added to the end of the automatic path (e.g. the open record). */
  extras?: BreadcrumbItem[];
  /** Shows even with a single step (by default it hides: the title already says where you are). */
  showSingle?: boolean;
  className?: string;
}

/**
 * Navigation trail (breadcrumb). The last step is the current page; the
 * middle ones with a route are links. On a narrow screen it becomes just "‹ level above".
 */
export function Breadcrumb({ items: explicitos, extras = [], showSingle: mostrarUnico = false, separator: separador, icons: icones, appearance: aparencia, className }: BreadcrumbProps) {
  const t = useMessages();
  const ctx = useContext(TrilhaCtx);
  const itens = [...(explicitos ?? ctx?.items ?? []), ...extras];
  if (!itens.length || (itens.length < 2 && !mostrarUnico)) return null;

  const modelo = ctx?.variant ?? {};
  const sep = separador ?? modelo.separator ?? 'chevron';
  const modoIcones = icones ?? modelo.icons ?? 'start';
  const aparenciaFinal = aparencia ?? modelo.appearance ?? 'simple';
  const marcaSep = typeof sep === 'string' && sep in SEPARADORES ? SEPARADORES[sep] : sep;

  const ultimo = itens.length - 1;
  const desenharLink = (it: BreadcrumbItem, conteudo: ReactNode, classe: string) =>
    ctx ? ctx.link(it.route!, conteudo, classe) : <a href={it.route} className={classe}>{conteudo}</a>;
  // level above with a destination: the only step shown on a narrow screen
  let pai = -1;
  for (let i = ultimo - 1; i >= 0; i--)
    if (itens[i].route) {
      pai = i;
      break;
    }

  return (
    <nav className={cx('kl-breadcrumb', `kl-breadcrumb--${aparenciaFinal}`, className)} aria-label={t.trilha.rotulo}>
      <ol className="kl-breadcrumb-list">
        {itens.map((it, i) => {
          const comIcone = !!it.icon && (modoIcones === 'all' || (modoIcones === 'start' && i === 0));
          const conteudo = (
            <Fragment>
              {comIcone && <Icon icon={it.icon} className="kl-breadcrumb-icon" />}
              <span className="kl-breadcrumb-label">{it.label}</span>
            </Fragment>
          );
          return (
            <li key={`${i}-${it.label}`} className={cx('kl-breadcrumb-item', i === pai && 'is-pai')}>
              {i > 0 && (
                <span className="kl-breadcrumb-sep" aria-hidden="true">
                  {marcaSep}
                </span>
              )}
              {i === ultimo ? (
                <span className="kl-breadcrumb-current" aria-current="page" title={it.label}>
                  {conteudo}
                </span>
              ) : it.route ? (
                desenharLink(
                  it,
                  <>
                    <Icon icon="chevron-left" className="kl-breadcrumb-back" />
                    {conteudo}
                  </>,
                  'kl-breadcrumb-link',
                )
              ) : (
                <span className="kl-breadcrumb-group" title={it.label}>
                  {conteudo}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
