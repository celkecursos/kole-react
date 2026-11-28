import type { CSSProperties, Key, ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Button } from '../Button/Button';
import { Pagination, type PaginationProps } from '../Pagination/Pagination';
import { Skeleton } from '../Skeleton/Skeleton';
import { EmptyState } from '../EmptyState/EmptyState';
import './CardList.css';
import { useMessages } from '../../i18n/context';

export interface CardListProps<T> {
  items: T[];
  /** Builds each item's card (usually a `<Card>` composed by the module). */
  card: (item: T, indice: number) => ReactNode;
  getKey?: (item: T, indice: number) => Key;
  /** Minimum width of each cell (default: 16rem) — defines how many columns fit. */
  minWidth?: string;
  /** Height of the skeletons: calibrate it by YOUR card's height (default: 8.5rem). */
  cardHeight?: string;
  /** Accessible name of the grid. */
  label?: string;
  /** First load: skeletons in place of the cards. */
  loading?: boolean;
  /** Reload: keeps the grid dimmed. */
  refreshing?: boolean;
  error?: string | boolean;
  onReload?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: string;
  emptyActions?: ReactNode;
  pagination?: Omit<PaginationProps, 'embedded' | 'className'>;
  className?: string;
}

/** Listing as a card grid, sibling of `Table` (sorting lives in the filter bar). */
export function CardList<T>({
  items: itens,
  card,
  getKey: chave = (i, n) => ((i as { id?: Key }).id ?? n) as Key,
  minWidth: larguraMin = '16rem',
  cardHeight: alturaCard = '8.5rem',
  label: rotulo,
  loading: carregando,
  refreshing: atualizando,
  error: erro,
  onReload: aoRecarregar,
  emptyTitle: vazioTituloProp,
  emptyDescription: vazioDescricao,
  emptyIcon: vazioIcone = 'inbox',
  emptyActions: vazioAcoes,
  pagination: paginacao,
  className,
}: CardListProps<T>) {
  const t = useMessages();
  const vazioTitulo = vazioTituloProp ?? t.estados.vazioTitulo;
  const estilo = { '--kl-cards-min': larguraMin } as CSSProperties;

  let corpo: ReactNode;
  if (carregando) {
    corpo = (
      <div className="kl-card-list" style={estilo} role="status" aria-busy="true" aria-label={t.estados.carregandoRegistros}>
        {Array.from({ length: Math.min(paginacao?.size ?? 6, 12) }, (_, i) => (
          <Skeleton key={i} height={alturaCard} />
        ))}
      </div>
    );
  } else if (erro) {
    corpo = (
      <EmptyState icon="triangle-alert" title={t.estados.erroTitulo} description={typeof erro === 'string' ? erro : t.estados.erroDescricao}>
        {aoRecarregar && <Button label={t.comum.tentarDeNovo} icon="refresh-cw" severity="secondary" onClick={aoRecarregar} />}
      </EmptyState>
    );
  } else if (!itens.length) {
    corpo = (
      <EmptyState icon={vazioIcone} title={vazioTitulo} description={vazioDescricao}>
        {vazioAcoes}
      </EmptyState>
    );
  } else {
    corpo = (
      <div
        className={cx('kl-card-list', atualizando && 'is-atualizando')}
        style={estilo}
        role={rotulo ? 'group' : undefined}
        aria-label={rotulo || undefined}
        aria-busy={atualizando || undefined}
      >
        {itens.map((item, i) => (
          <div key={chave(item, i)} className="kl-card-list-cell">
            {card(item, i)}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={cx('kl-card-list-list', className)}>
      {corpo}
      {paginacao && !carregando && !erro && paginacao.total > 0 && <Pagination {...paginacao} />}
    </div>
  );
}
