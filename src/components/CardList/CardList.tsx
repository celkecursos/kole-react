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
  card: (item: T, index: number) => ReactNode;
  getKey?: (item: T, index: number) => Key;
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
  items,
  card,
  getKey: key = (i, n) => ((i as { id?: Key }).id ?? n) as Key,
  minWidth: minWidth = '16rem',
  cardHeight: cardHeight = '8.5rem',
  label,
  loading,
  refreshing,
  error,
  onReload,
  emptyTitle: emptyTitleProp,
  emptyDescription,
  emptyIcon: emptyIcon = 'inbox',
  emptyActions,
  pagination,
  className,
}: CardListProps<T>) {
  const t = useMessages();
  const emptyTitle = emptyTitleProp ?? t.states.emptyTitle;
  const style = { '--kl-cards-min': minWidth } as CSSProperties;

  let body: ReactNode;
  if (loading) {
    body = (
      <div className="kl-card-list" style={style} role="status" aria-busy="true" aria-label={t.states.loadingRecords}>
        {Array.from({ length: Math.min(pagination?.size ?? 6, 12) }, (_, i) => (
          <Skeleton key={i} height={cardHeight} />
        ))}
      </div>
    );
  } else if (error) {
    body = (
      <EmptyState icon="triangle-alert" title={t.states.errorTitle} description={typeof error === 'string' ? error : t.states.errorDescription}>
        {onReload && <Button label={t.common.tryAgain} icon="refresh-cw" severity="secondary" onClick={onReload} />}
      </EmptyState>
    );
  } else if (!items.length) {
    body = (
      <EmptyState icon={emptyIcon} title={emptyTitle} description={emptyDescription}>
        {emptyActions}
      </EmptyState>
    );
  } else {
    body = (
      <div
        className={cx('kl-card-list', refreshing && 'is-refreshing')}
        style={style}
        role={label ? 'group' : undefined}
        aria-label={label || undefined}
        aria-busy={refreshing || undefined}
      >
        {items.map((item, i) => (
          <div key={key(item, i)} className="kl-card-list-cell">
            {card(item, i)}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={cx('kl-card-list-list', className)}>
      {body}
      {pagination && !loading && !error && pagination.total > 0 && <Pagination {...pagination} />}
    </div>
  );
}
