import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import { Breadcrumb, type BreadcrumbItem } from '../Breadcrumb/Breadcrumb';
import { useMessages } from '../../i18n/context';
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
  /** Shows the round back button (arrow) before the icon, as in `Form` and `Tabs`. */
  onBack?: () => void;
  /** Buttons to the right of the title. */
  actions?: ReactNode;
  /** Descriptive text below. */
  children?: ReactNode;
  className?: string;
}

export function PageHeader({ title, icon, category, breadcrumb, onBack, actions, children, className }: PageHeaderProps) {
  const t = useMessages();
  return (
    <header className={cx('kl-header', className)}>
      <div className="kl-header-top">
        {onBack && (
          <button type="button" className="kl-back" aria-label={t.common.back} title={t.common.back} onClick={onBack}>
            <Icon icon="arrow-left" />
          </button>
        )}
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
