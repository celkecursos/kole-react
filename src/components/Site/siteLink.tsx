import { createContext, useContext, type MouseEvent, type ReactNode } from 'react';
import type { LinkProps } from '../AppShell/AppShell';

export interface ContextoLinkSite {
  onNavigate?: (rota: string) => void;
  renderLink?: (props: LinkProps) => ReactNode;
  /** Called after each navigation (`SiteShell` closes the mobile menu). */
  aoNavegou?: () => void;
}

const LinkSiteCtx = createContext<ContextoLinkSite>({});
export const ProvedorLinkSite = LinkSiteCtx.Provider;

/** Ctrl, Shift, Alt, ⌘ or middle button: the browser opens another tab or window, without the router. */
function abreForaDaPagina(e: MouseEvent<HTMLAnchorElement>) {
  return e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
}

/**
 * A real link (`<a href>`) that, inside `SiteShell`, navigates through the app's
 * router (`onNavigate` or `renderLink`). Outside it, it's a regular link.
 */
export function useLinkSite() {
  const { onNavigate: aoNavegar, renderLink, aoNavegou } = useContext(LinkSiteCtx);
  return (href: string, conteudo: ReactNode, className: string, extra?: { atual?: boolean; onClick?: () => void; label?: string }) => {
    const props: LinkProps & { 'aria-label'?: string } = {
      href,
      className,
      children: conteudo,
      'aria-current': extra?.atual ? 'page' : undefined,
      onClick: (e) => {
        extra?.onClick?.();
        if (abreForaDaPagina(e)) return;
        if (aoNavegar && !renderLink) {
          e.preventDefault();
          aoNavegar(href);
        }
        aoNavegou?.();
      },
    };
    if (extra?.label) props['aria-label'] = extra.label;
    return renderLink ? renderLink(props) : <a {...props} />;
  };
}
