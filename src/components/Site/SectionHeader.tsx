import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import './SectionHeader.css';

export interface SectionHeaderProps {
  title: string;
  /** Short text above the title, uppercase and orange (e.g. "Novidades"). */
  eyebrow?: string;
  description?: ReactNode;
  /** On the right (e.g. a "Ver todos →" link). */
  action?: ReactNode;
  /** Heading level. Default: `2`. */
  level?: 1 | 2 | 3;
  /** Page `title` (larger) or `section` (default). */
  size?: 'page' | 'section';
  /** `center` for centered sections (FAQ, plans). */
  align?: 'start' | 'center';
  className?: string;
}

/** Site section or page title, with an eyebrow and an action. */
export function SectionHeader({ title, eyebrow, description, action, level: level = 2, size: size = 'section', align: align = 'start', className }: SectionHeaderProps) {
  const Title = `h${level}` as 'h1' | 'h2' | 'h3';
  return (
    <div className={cx('kl-header-section', `kl-header-section--${size}`, align === 'center' && 'kl-header-section--center', className)}>
      <div className="kl-header-section-text">
        {eyebrow && <div className="kl-header-section-over">{eyebrow}</div>}
        <Title className="kl-header-section-title">{title}</Title>
        {description && <p className="kl-header-section-desc">{description}</p>}
      </div>
      {action && <div className="kl-header-section-action">{action}</div>}
    </div>
  );
}
