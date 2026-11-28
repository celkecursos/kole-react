import { createContext, Fragment, useContext, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import './Breadcrumb.css';
import { useMessages } from '../../i18n/context';

/** Um passo da trilha. Sem `route`, aparece como texto (grupo do menu). */
export interface BreadcrumbItem {
  label: string;
  route?: string;
  icon?: IconProp;
}

/** Separadores prontos, ou qualquer nó React (ex.: `'|'` ou um ícone). */
export type BreadcrumbSeparator = 'chevron' | 'bar' | 'double' | 'arrow' | 'tilde' | 'dot' | ReactNode;

/** Aparência da trilha — pode valer para o sistema todo (`AppShell.breadcrumbTemplate`). */
export interface BreadcrumbStyle {
  /** Padrão: `chevron` (›). */
  separator?: BreadcrumbSeparator;
  /** Ícones: só no Início (padrão), em todos os passos que têm, ou nenhum. */
  icons?: 'start' | 'all' | 'none';
  /** `simple` (padrão) · `background` = faixa com fundo suave. */
  appearance?: 'simple' | 'background';
}

interface CtxTrilha {
  /** Caminho da página atual, calculado do menu (já com "Início"). */
  items: BreadcrumbItem[];
  /** Desenha um link pelo mesmo caminho dos links do menu (renderLink/aoNavegar). */
  link: (rota: string, conteudo: ReactNode, className: string) => ReactNode;
  /** Modelo padrão do sistema. */
  variant?: BreadcrumbStyle;
}

const TrilhaCtx = createContext<CtxTrilha | null>(null);
export const ProvedorTrilha = TrilhaCtx.Provider;

/** Caminho calculado pela `AppShell` para a rota atual (vazio fora dela). */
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
 * Caminho no menu até o item da rota atual: seção › grupo(s) › item. Vence o
 * item de rota mais longa que casa (em `/pedidos/new`, "Novo pedido" ganha
 * de "Pedidos").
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
  /** Passos explícitos. Sem a prop, usa o caminho calculado pela `AppShell`. */
  items?: BreadcrumbItem[];
  /** Passos acrescentados ao final do caminho automático (ex.: o registro aberto). */
  extras?: BreadcrumbItem[];
  /** Mostra mesmo com um passo só (por padrão, some: o título já diz onde se está). */
  showSingle?: boolean;
  className?: string;
}

/**
 * Trilha de navegação (breadcrumb). O último passo é a página atual; os do
 * meio com rota são links. Em tela estreita vira só "‹ nível de cima".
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
  // nível de cima com destino: o único passo que aparece em tela estreita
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
