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
export function EmptyState({ title, description, icon: icon = 'inbox', children, className }: EmptyStateProps) {
  return (
    <div className={cx('kl-empty', className)}>
      <div className="kl-empty-icon">
        <Icon icon={icon} />
      </div>
      <div className="kl-empty-title">{title}</div>
      {description && <div className="kl-empty-desc">{description}</div>}
      {children && <div className="kl-empty-actions">{children}</div>}
    </div>
  );
}
