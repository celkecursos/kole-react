import { Icon } from '../../utils/Icon';
import { cx } from '../../utils/cx';
import './Pagination.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export interface PaginationProps {
  total: number;
  /** Current page, starting at 1. */
  page: number;
  size: number;
  optionsSize?: number[];
  onPageChange: (page: number) => void;
  onSizeChange?: (size: number) => void;
  /** No border of its own (inside the table's card). */
  embedded?: boolean;
  className?: string;
}

type Item = number | '…';

function pageList(current: number, total: number): Item[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, '…', total];
  if (current >= total - 3) return [1, '…', total - 4, total - 3, total - 2, total - 1, total];
  return [1, '…', current - 1, current, current + 1, '…', total];
}

export function Pagination({
  total,
  page,
  size,
  optionsSize: sizeOptions = [10, 20, 50, 100],
  onPageChange,
  onSizeChange,
  embedded,
  className,
}: PaginationProps) {
  const t = useMessages();
  // "Showing " and " of 33" around the bold range
  const showing = interpolate(t.pagination.showing, { total }).split('{range}');
  const totalPages = Math.max(1, Math.ceil(total / size));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = total ? (current - 1) * size + 1 : 0;
  const end = Math.min(current * size, total);
  const go = (p: number) => p >= 1 && p <= totalPages && p !== current && onPageChange(p);

  return (
    <nav className={cx('kl-pagination', embedded && 'kl-pagination--embedded', className)} aria-label={t.pagination.label}>
      <span className="kl-pagination-showing">
        {showing[0]}
        <strong>{total ? `${start}–${end}` : '0'}</strong>
        {showing[1]}
      </span>
      <div className="kl-pagination-right">
        {onSizeChange && sizeOptions.length > 0 && (
          <label className="kl-pagination-per">
            {t.pagination.perPage}
            <select className="kl-pagination-select" value={size} onChange={(e) => onSizeChange(Number(e.target.value))}>
              {sizeOptions.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="kl-pagination-pages">
          <button type="button" className="kl-pagination-btn" aria-label={t.pagination.previous} disabled={current === 1} onClick={() => go(current - 1)}>
            <Icon icon="chevron-left" />
          </button>
          {pageList(current, totalPages).map((p, i) =>
            p === '…' ? (
              <span key={`g${i}`} className="kl-pagination-btn kl-pagination-gap" aria-hidden="true">
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                className={cx('kl-pagination-btn', p === current && 'is-on')}
                aria-current={p === current ? 'page' : undefined}
                onClick={() => go(p)}
              >
                {p}
              </button>
            ),
          )}
          <button
            type="button"
            className="kl-pagination-btn"
            aria-label={t.pagination.next}
            disabled={current === totalPages}
            onClick={() => go(current + 1)}
          >
            <Icon icon="chevron-right" />
          </button>
        </div>
      </div>
    </nav>
  );
}
