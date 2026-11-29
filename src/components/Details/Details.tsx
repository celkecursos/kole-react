import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import './Details.css';

export interface DetailsProps {
  label: string;
  /** Value as text; `children` replaces it. Empty shows a dash. */
  value?: ReactNode;
  /** `column` = label on top · `row` = label on the left, value on the right. */
  layout?: 'column' | 'row';
  children?: ReactNode;
  className?: string;
}

/** Label/value pair for view screens. */
export function Details({ label, value, layout: layout = 'column', children, className }: DetailsProps) {
  const content = children ?? (value === undefined || value === null || value === '' ? '—' : value);
  return (
    <div className={cx('kl-details', layout === 'row' && 'kl-details--row', className)}>
      <span className="kl-details-label">{label}</span>
      <span className="kl-details-value">{content}</span>
    </div>
  );
}
