import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import { Breadcrumb, type BreadcrumbItem } from '../Breadcrumb/Breadcrumb';
import './PageHeader.css';

export interface PageHeaderProps {
  title: string;
  icon?: IconProp;
  /** Small uppercase line above the title. */
  category?: string;
  /**
   * Breadcrumb right below the title. `true` = automatic path from the menu (via `AppShell`); a list =
   * automatic + these steps at the end (e.g. the open record).
   */
  breadcrumb?: boolean | BreadcrumbItem[];
  /** Buttons to the right of the title. */
  actions?: ReactNode;
  /** Descriptive text below. */
  children?: ReactNode;
  className?: string;
}

export function PageHeader({ title, icon, category, breadcrumb, actions, children, className }: PageHeaderProps) {
  return (
    <header className={cx('kl-header', className)}>
      <div className="kl-header-top">
        {icon && (
          <span className="kl-header-tile">
            <Icon icon={icon} />
          </span>
        )}
        <div className="kl-header-titles">
          {category && <p className="kl-header-category">{category}</p>}
          <h1 className="kl-header-title">{title}</h1>
          {breadcrumb && <Breadcrumb extras={Array.isArray(breadcrumb) ? breadcrumb : undefined} className="kl-header-breadcrumb" />}
        </div>
        {actions && <div className="kl-header-actions">{actions}</div>}
      </div>
      {children && <div className="kl-header-description">{children}</div>}
    </header>
  );
}
