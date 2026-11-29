import { createContext, useContext, type MouseEvent, type ReactNode } from 'react';
import type { LinkProps } from '../AppShell/AppShell';

export interface SiteLinkContext {
  onNavigate?: (route: string) => void;
  renderLink?: (props: LinkProps) => ReactNode;
  /** Called after each navigation (`SiteShell` closes the mobile menu). */
  onNavigated?: () => void;
}

const LinkSiteCtx = createContext<SiteLinkContext>({});
export const SiteLinkProvider = LinkSiteCtx.Provider;

/** Ctrl, Shift, Alt, ⌘ or middle button: the browser opens another tab or window, without the router. */
function opensOutside(e: MouseEvent<HTMLAnchorElement>) {
  return e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
}

/**
 * A real link (`<a href>`) that, inside `SiteShell`, navigates through the app's
 * router (`onNavigate` or `renderLink`). Outside it, it's a regular link.
 */
export function useLinkSite() {
  const { onNavigate, renderLink, onNavigated } = useContext(LinkSiteCtx);
  return (href: string, content: ReactNode, className: string, extra?: { current?: boolean; onClick?: () => void; label?: string }) => {
    const props: LinkProps & { 'aria-label'?: string } = {
      href,
      className,
      children: content,
      'aria-current': extra?.current ? 'page' : undefined,
      onClick: (e) => {
        extra?.onClick?.();
        if (opensOutside(e)) return;
        if (onNavigate && !renderLink) {
          e.preventDefault();
          onNavigate(href);
        }
        onNavigated?.();
      },
    };
    if (extra?.label) props['aria-label'] = extra.label;
    return renderLink ? renderLink(props) : <a {...props} />;
  };
}
