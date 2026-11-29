import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import './CtaBanner.css';

export interface CtaBannerProps {
  title: string;
  description?: ReactNode;
  /** Buttons on the right. */
  actions?: ReactNode;
  /** `primary` = brand blue (default) · `dark` = navy. */
  color?: 'primary' | 'dark';
  /** Heading level. Default: `2`. */
  level?: 2 | 3;
  className?: string;
}

/** Call-to-action strip ("Ready to start?"), with buttons. */
export function CtaBanner({ title, description, actions, color: color = 'primary', level: level = 2, className }: CtaBannerProps) {
  const Title = `h${level}` as 'h2' | 'h3';
  return (
    <div className={cx('kl-cta-banner', `kl-cta-banner--${color}`, className)}>
      <div className="kl-cta-banner-text">
        <Title className="kl-cta-banner-title">{title}</Title>
        {description && <p className="kl-cta-banner-desc">{description}</p>}
      </div>
      {actions && <div className="kl-cta-banner-actions">{actions}</div>}
    </div>
  );
}
