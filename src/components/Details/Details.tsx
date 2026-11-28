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
export function Details({ label: rotulo, value: valor, layout: disposicao = 'column', children, className }: DetailsProps) {
  const conteudo = children ?? (valor === undefined || valor === null || valor === '' ? '—' : valor);
  return (
    <div className={cx('kl-details', disposicao === 'row' && 'kl-details--row', className)}>
      <span className="kl-details-label">{rotulo}</span>
      <span className="kl-details-value">{conteudo}</span>
    </div>
  );
}
