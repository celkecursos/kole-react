import { cx } from '../../utils/cx';
import './PillFilter.css';

export interface PillFilterOption<V extends string = string> {
  value: V;
  label: string;
}

export interface PillFilterProps<V extends string = string> {
  options: PillFilterOption<V>[];
  value: V;
  onChange: (value: V) => void;
  /** Filter name for screen readers (e.g. "Categoria"). */
  label: string;
  /** `wrap` = several lines (default) · `scroll` = a single line, scrolling sideways. */
  layout?: 'wrap' | 'scroll';
  align?: 'start' | 'center';
  className?: string;
}

/** Single-choice filter as pills (categories, regions, states). The chosen one is dark. */
export function PillFilter<V extends string = string>({ options, value, onChange, label, layout: layout = 'wrap', align: align = 'start', className }: PillFilterProps<V>) {
  return (
    <div className={cx('kl-pills', `kl-pills--${layout}`, `kl-pills--${align}`, className)} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" className="kl-pill" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
