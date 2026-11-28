import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import './EmptyState.css';

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: IconProp;
  /** Botões de ação abaixo do texto. */
  children?: ReactNode;
  className?: string;
}

/** Estado vazio (lista sem registros, busca sem resultado…). */
export function EmptyState({ title: titulo, description: descricao, icon: icone = 'inbox', children, className }: EmptyStateProps) {
  return (
    <div className={cx('kl-empty', className)}>
      <div className="kl-empty-icon">
        <Icon icon={icone} />
      </div>
      <div className="kl-empty-title">{titulo}</div>
      {descricao && <div className="kl-empty-desc">{descricao}</div>}
      {children && <div className="kl-empty-actions">{children}</div>}
    </div>
  );
}
