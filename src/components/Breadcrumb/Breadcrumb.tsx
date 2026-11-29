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

interface BreadcrumbCtx {
  /** Path of the current page, computed from the menu (already with "Home"). */
  items: BreadcrumbItem[];
  /** Renders a link through the same path as the menu links (renderLink/onNavigate). */
  link: (route: string, content: ReactNode, className: string) => ReactNode;
  /** System default style. */
  variant?: BreadcrumbStyle;
}

const BreadcrumbCtxValue = createContext<BreadcrumbCtx | null>(null);
export const BreadcrumbProvider = BreadcrumbCtxValue.Provider;

/** Path computed by `AppShell` for the current route (empty outside it). */
export function useBreadcrumb(): BreadcrumbItem[] {
  return useContext(BreadcrumbCtxValue)?.items ?? [];
}

interface MenuNode {
  label: string;
  route?: string;
  icon?: IconProp;
  children?: MenuNode[];
}

/**
 * Path in the menu to the current route's item: section › group(s) › item. The
 * item with the longest matching route wins (on `/pedidos/new`, "Novo pedido"
 * wins over "Pedidos").
 */
export function menuPath(
  sections: { label?: string; items: MenuNode[] }[],
  active: (route?: string) => boolean,
): BreadcrumbItem[] {
  let best: BreadcrumbItem[] = [];
  let size = -1;
  const visit = (items: MenuNode[], parents: BreadcrumbItem[]) => {
    for (const item of items) {
      if (item.route && active(item.route) && item.route.length > size) {
        best = [...parents, { label: item.label, route: item.route, icon: item.icon }];
        size = item.route.length;
      }
      if (item.children) visit(item.children, [...parents, { label: item.label, icon: item.icon }]);
    }
  };
  for (const s of sections) visit(s.items, s.label ? [{ label: s.label }] : []);
  return best;
}

const SEPARATORS: Record<string, ReactNode> = {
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
export function Breadcrumb({ items: explicitItems, extras = [], showSingle: showSingle = false, separator, icons, appearance, className }: BreadcrumbProps) {
  const t = useMessages();
  const ctx = useContext(BreadcrumbCtxValue);
  const items = [...(explicitItems ?? ctx?.items ?? []), ...extras];
  if (!items.length || (items.length < 2 && !showSingle)) return null;

  const template = ctx?.variant ?? {};
  const sep = separator ?? template.separator ?? 'chevron';
  const iconsMode = icons ?? template.icons ?? 'start';
  const finalAppearance = appearance ?? template.appearance ?? 'simple';
  const separatorNode = typeof sep === 'string' && sep in SEPARATORS ? SEPARATORS[sep] : sep;

  const last = items.length - 1;
  const drawLink = (it: BreadcrumbItem, content: ReactNode, cls: string) =>
    ctx ? ctx.link(it.route!, content, cls) : <a href={it.route} className={cls}>{content}</a>;
  // level above with a destination: the only step shown on a narrow screen
  let parent = -1;
  for (let i = last - 1; i >= 0; i--)
    if (items[i].route) {
      parent = i;
      break;
    }

  return (
    <nav className={cx('kl-breadcrumb', `kl-breadcrumb--${finalAppearance}`, className)} aria-label={t.breadcrumb.label}>
      <ol className="kl-breadcrumb-list">
        {items.map((it, i) => {
          const withIcon = !!it.icon && (iconsMode === 'all' || (iconsMode === 'start' && i === 0));
          const content = (
            <Fragment>
              {withIcon && <Icon icon={it.icon} className="kl-breadcrumb-icon" />}
              <span className="kl-breadcrumb-label">{it.label}</span>
            </Fragment>
          );
          return (
            <li key={`${i}-${it.label}`} className={cx('kl-breadcrumb-item', i === parent && 'is-parent')}>
              {i > 0 && (
                <span className="kl-breadcrumb-sep" aria-hidden="true">
                  {separatorNode}
                </span>
              )}
              {i === last ? (
                <span className="kl-breadcrumb-current" aria-current="page" title={it.label}>
                  {content}
                </span>
              ) : it.route ? (
                drawLink(
                  it,
                  <>
                    <Icon icon="chevron-left" className="kl-breadcrumb-back" />
                    {content}
                  </>,
                  'kl-breadcrumb-link',
                )
              ) : (
                <span className="kl-breadcrumb-group" title={it.label}>
                  {content}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
