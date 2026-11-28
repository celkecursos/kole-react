import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import './EmptyState.css';

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: IconProp;
  /** Action buttons below the text. */
  children?: ReactNode;
  className?: string;
}

/** Empty state (list without records, search without results…). */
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
