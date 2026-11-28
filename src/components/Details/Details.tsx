import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import './Details.css';

export interface DetailsProps {
  label: string;
  /** Valor em texto; `children` substitui. Vazio mostra travessão. */
  value?: ReactNode;
  /** `column` = rótulo em cima · `row` = rótulo à esquerda, valor à direita. */
  layout?: 'column' | 'row';
  children?: ReactNode;
  className?: string;
}

/** Par rótulo/valor para telas de visualização. */
export function Details({ label: rotulo, value: valor, layout: disposicao = 'column', children, className }: DetailsProps) {
  const conteudo = children ?? (valor === undefined || valor === null || valor === '' ? '—' : valor);
  return (
    <div className={cx('kl-details', disposicao === 'row' && 'kl-details--row', className)}>
      <span className="kl-details-label">{rotulo}</span>
      <span className="kl-details-value">{conteudo}</span>
    </div>
  );
}
