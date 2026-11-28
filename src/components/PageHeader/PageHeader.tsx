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

export function PageHeader({ title: titulo, icon: icone, category: categoria, breadcrumb: trilha, actions: acoes, children, className }: PageHeaderProps) {
  return (
    <header className={cx('kl-header', className)}>
      <div className="kl-header-top">
        {icone && (
          <span className="kl-header-tile">
            <Icon icon={icone} />
          </span>
        )}
        <div className="kl-header-titles">
          {categoria && <p className="kl-header-category">{categoria}</p>}
          <h1 className="kl-header-title">{titulo}</h1>
          {trilha && <Breadcrumb extras={Array.isArray(trilha) ? trilha : undefined} className="kl-header-breadcrumb" />}
        </div>
        {acoes && <div className="kl-header-actions">{acoes}</div>}
      </div>
      {children && <div className="kl-header-description">{children}</div>}
    </header>
  );
}
