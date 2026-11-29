import { Icon } from '../../utils/Icon';
import type { FormEvent, ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Alert } from '../Alert/Alert';
import { Button } from '../Button/Button';
import { Chip } from '../Chip/Chip';
import './FilterBar.css';
import { useMessages } from '../../i18n/context';

export interface AppliedFilter {
  field: string;
  label: string;
  onRemove?: () => void;
}

export interface FilterBarProps {
  /** Filter fields — preferably with `variant="inline"`. */
  children: ReactNode;
  onSearch: () => void;
  onClear?: () => void;
  /** Chips of the filters already applied. */
  applied?: AppliedFilter[];
  /** There are changes not yet searched (amber dot + notice). */
  changed?: boolean;
  searching?: boolean;
  /** `bar` = single line in a card · `section` = frame with the "Filtros" legend. */
  appearance?: 'bar' | 'section';
  className?: string;
}

/** Listing filter bar: fields + Search + Clear + chips. */
export function FilterBar({
  children,
  onSearch,
  onClear,
  applied: applied = [],
  changed,
  searching,
  appearance: appearance = 'bar',
  className,
}: FilterBarProps) {
  const t = useMessages();
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearch();
  };
  return (
    <div className={cx('kl-filters', className)}>
      <form onSubmit={onSubmit} noValidate>
        <fieldset className={cx('kl-filter-field', appearance === 'section' && 'kl-filter-field--section')}>
          {appearance === 'section' && (
            <legend className="kl-filter-field-legend">
              <Icon icon="funnel" />
              Filtros
            </legend>
          )}
          <div className={cx('kl-filter-bar', appearance === 'section' && 'kl-filter-bar--section')}>
            <div className="kl-filter-bar-fields">{children}</div>
            <div className="kl-filter-bar-actions">
              <span className="kl-filter-bar-search">
                <Button
                  type="submit"
                  label={t.filterBar.search}
                  icon="search"
                  loading={searching}
                  aria-label={changed ? t.filterBar.searchChanged : t.filterBar.search}
                />
                {changed && <span className="kl-filter-bar-dot" aria-hidden="true" />}
              </span>
              {onClear && (
                <Button icon="funnel-x" severity="secondary" aria-label={t.filterBar.clear} tooltip={t.filterBar.clear} onClick={onClear} />
              )}
            </div>
          </div>
        </fieldset>
      </form>
      {changed && (
        <div className="kl-filter-bar-warnings">
          <Alert severity="warning" message={t.filterBar.changed} />
        </div>
      )}
      {applied.length > 0 && (
        <div className="kl-filter-bar-chips" role="list" aria-label={t.filterBar.applied}>
          {applied.map((f) => (
            <span role="listitem" key={f.field}>
              <Chip field={f.field} label={f.label} onRemove={f.onRemove} />
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
