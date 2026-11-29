import { Icon } from '../../utils/Icon';
import { useEffect, useRef, type Key, type MouseEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { readField } from '../../utils/text';
import type { Severity } from '../../utils/types';
import { Button } from '../Button/Button';
import { Pagination, type PaginationProps } from '../Pagination/Pagination';
import { Skeleton } from '../Skeleton/Skeleton';
import { Status } from '../Status/Status';
import { EmptyState } from '../EmptyState/EmptyState';
import './Table.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export interface Column<T> {
  /** Field key in the record (accepts a dotted path: `endereco.city`). */
  field: string;
  label: string;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  /** Strong text (main column). */
  featured?: boolean;
  uppercase?: boolean;
  width?: string;
  /** Formats the cell's raw value. */
  format?: (value: unknown, row: T) => ReactNode;
  /** Renders the cell as a status badge. */
  severity?: (row: T) => Severity;
  /** Fully custom cell. */
  render?: (row: T) => ReactNode;
}

export interface Sort {
  field: string;
  direction: 'asc' | 'desc';
}

export interface TableProps<T> {
  columns: Column<T>[];
  rows: T[];
  /** Key of each row (default: `row.id` or the index). */
  getRowKey?: (row: T, index: number) => Key;
  /** Action buttons per row (use `<RowAction>`), in the last column. */
  actions?: (row: T) => ReactNode;
  appearance?: 'striped' | 'grid';
  label?: string;
  /** First load: skeletons in place of the rows. */
  loading?: boolean;
  /** Reload (paging/sorting): keeps the table dimmed. */
  refreshing?: boolean;
  error?: string | boolean;
  onReload?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: string;
  emptyActions?: ReactNode;
  sort?: Sort | null;
  onSort?: (field: string) => void;
  selection?: 'single' | 'multiple';
  selected?: Key[];
  onSelectionChange?: (keys: Key[]) => void;
  onRowClick?: (row: T) => void;
  /** Controlled pagination (server). */
  pagination?: Omit<PaginationProps, 'embedded' | 'className'>;
  className?: string;
}

/** Kept for compatibility: it's the utilities' `readField`. */
export const fieldValue = readField;

function SelectionCheckbox({ checked, indeterminate, label: labelText, onChange }: { checked: boolean; indeterminate?: boolean; label: string; onChange: () => void }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = !!indeterminate;
  }, [indeterminate]);
  return (
    <label className="kl-table-select" onClick={(e) => e.stopPropagation()}>
      <input ref={ref} type="checkbox" className="kl-table-select-in" checked={checked} onChange={onChange} aria-label={labelText} />
      <span className="kl-table-select-visual" aria-hidden="true" />
    </label>
  );
}

const WIDTHS = ['70%', '55%', '82%', '64%', '48%'];

export function Table<T>({
  columns,
  rows: records,
  getRowKey: key = (l, i) => ((l as { id?: Key }).id ?? i) as Key,
  actions,
  appearance: appearance = 'striped',
  label: labelProp,
  loading,
  refreshing,
  error,
  onReload,
  emptyTitle: emptyTitleProp,
  emptyDescription,
  emptyIcon: emptyIcon = 'inbox',
  emptyActions,
  sort,
  onSort,
  selection,
  selected: selected = [],
  onSelectionChange,
  onRowClick,
  pagination,
  className,
}: TableProps<T>) {
  const t = useMessages();
  const label = labelProp ?? t.table.label;
  const emptyTitle = emptyTitleProp ?? t.states.emptyTitle;
  const keys = records.map(key);
  const sel = new Set(selected);
  const all = keys.length > 0 && keys.every((k) => sel.has(k));
  const some = !all && keys.some((k) => sel.has(k));

  const toggle = (k: Key) => {
    if (selection === 'single') onSelectionChange?.(sel.has(k) ? [] : [k]);
    else onSelectionChange?.(sel.has(k) ? selected.filter((s) => s !== k) : [...selected, k]);
  };
  const toggleAll = () => {
    if (all) onSelectionChange?.(selected.filter((s) => !keys.includes(s)));
    else onSelectionChange?.([...new Set([...selected, ...keys])]);
  };

  const onClick = (row: T, k: Key, e: MouseEvent) => {
    if ((e.target as HTMLElement).closest('button, a, input, label')) return;
    if (selection) toggle(k);
    else onRowClick?.(row);
  };

  const alignment = (c: Column<T>) => (c.align === 'center' ? 'is-center' : c.align === 'right' ? 'is-right' : undefined);

  const sortIcon = (c: Column<T>) => {
    if (sort?.field !== c.field) return <Icon icon="arrow-up-down" />;
    return <Icon icon={sort.direction === 'asc' ? 'arrow-up-narrow-wide' : 'arrow-down-wide-narrow'} className="is-on" />;
  };

  let body: ReactNode;
  if (loading) {
    body = (
      <div className="kl-table-loading" role="status" aria-busy="true" aria-label={t.states.loadingRecords}>
        <div className="kl-table-loading-head" />
        {Array.from({ length: Math.min(pagination?.size ?? 5, 8) }, (_, i) => (
          <div className="kl-table-loading-row" key={i}>
            <Skeleton width={WIDTHS[i % WIDTHS.length]} height="0.6875rem" />
          </div>
        ))}
      </div>
    );
  } else if (error) {
    body = (
      <div className="kl-table-empty">
        <EmptyState
          icon="triangle-alert"
          title={t.states.errorTitle}
          description={typeof error === 'string' ? error : t.states.errorDescription}
        >
          {onReload && <Button label={t.common.tryAgain} icon="refresh-cw" severity="secondary" onClick={onReload} />}
        </EmptyState>
      </div>
    );
  } else if (!records.length) {
    body = (
      <div className="kl-table-empty">
        <EmptyState icon={emptyIcon} title={emptyTitle} description={emptyDescription}>
          {emptyActions}
        </EmptyState>
      </div>
    );
  } else {
    body = (
      <div className={cx('kl-table-scroll', refreshing && 'is-refreshing')} tabIndex={0} role="region" aria-label={label} aria-busy={refreshing || undefined}>
        <table className={cx('kl-table', appearance === 'grid' && 'kl-table--grid')}>
          <thead>
            <tr>
              {selection && (
                <th className="kl-table-col-select" scope="col">
                  {selection === 'multiple' ? (
                    <SelectionCheckbox checked={all} indeterminate={some} label={t.table.selectAll} onChange={toggleAll} />
                  ) : (
                    <span className="kl-sr">{t.table.selection}</span>
                  )}
                </th>
              )}
              {columns.map((c) => (
                <th
                  key={c.field}
                  scope="col"
                  className={alignment(c)}
                  style={c.width ? { width: c.width } : undefined}
                  aria-sort={
                    sort?.field === c.field ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined
                  }
                >
                  {c.sortable && onSort ? (
                    <button type="button" className="kl-table-sort" onClick={() => onSort(c.field)}>
                      {c.label}
                      {sortIcon(c)}
                    </button>
                  ) : (
                    c.label
                  )}
                </th>
              ))}
              {actions && (
                <th className="kl-table-col-actions" scope="col">
                  {t.table.actions}
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {records.map((row, i) => {
              const k = keys[i];
              const checked = !!selection && sel.has(k);
              return (
                <tr
                  key={k}
                  className={cx((selection || onRowClick) && 'is-clickable', checked && 'is-selected')}
                  onClick={(e) => onClick(row, k, e)}
                >
                  {selection && (
                    <td className="kl-table-col-select">
                      <SelectionCheckbox checked={checked} label={interpolate(t.table.selectRow, { n: i + 1 })} onChange={() => toggle(k)} />
                    </td>
                  )}
                  {columns.map((c) => {
                    const v = fieldValue(row, c.field);
                    let cel: ReactNode;
                    if (c.render) cel = c.render(row);
                    else if (c.severity) cel = <Status label={String(c.format ? c.format(v, row) : v ?? '')} severity={c.severity(row)} />;
                    else if (c.format) cel = c.format(v, row);
                    else cel = v === null || v === undefined || v === '' ? '—' : String(v);
                    return (
                      <td key={c.field} className={cx(alignment(c), c.featured && 'is-featured', c.uppercase && 'is-uppercase')}>
                        {cel}
                      </td>
                    );
                  })}
                  {actions && (
                    <td className="kl-table-col-actions">
                      <div className="kl-table-actions">{actions(row)}</div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className={cx('kl-table-card', className)}>
      {body}
      {pagination && !loading && !error && pagination.total > 0 && <Pagination embedded {...pagination} />}
    </div>
  );
}
