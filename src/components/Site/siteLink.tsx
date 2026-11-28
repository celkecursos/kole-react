import { createContext, useContext, type MouseEvent, type ReactNode } from 'react';
import type { LinkProps } from '../AppShell/AppShell';

export interface ContextoLinkSite {
  onNavigate?: (rota: string) => void;
  renderLink?: (props: LinkProps) => ReactNode;
  /** Chamado depois de cada navegação (a `SiteShell` fecha o menu do celular). */
  aoNavegou?: () => void;
}

const LinkSiteCtx = createContext<ContextoLinkSite>({});
export const ProvedorLinkSite = LinkSiteCtx.Provider;

/** Ctrl, Shift, Alt, ⌘ ou botão do meio: o navegador abre em outra aba ou janela, sem o roteador. */
function abreForaDaPagina(e: MouseEvent<HTMLAnchorElement>) {
  return e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
}

/**
 * Link de verdade (`<a href>`) que, dentro da `SiteShell`, navega pelo roteador
 * do app (`onNavigate` ou `renderLink`). Fora dela, é um link comum.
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
