import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import './FeatureCard.css';

export interface FeatureCardProps {
  title: ReactNode;
  /** Supporting text. */
  children?: ReactNode;
  /** Icon in a light blue square. */
  icon?: IconProp;
  /** Instead of the icon, an orange number (e.g. "01" in the company's values). */
  number?: string;
  /** Small text above the title (e.g. "Telefone" on the contact card). */
  eyebrow?: string;
  /** Below the text (e.g. a "Saiba mais →" link). */
  action?: ReactNode;
  /** `vertical` = icon on top · `horizontal` = icon on the left. */
  format?: 'vertical' | 'horizontal';
  /** Heading level. Default: `3`. */
  level?: 2 | 3 | 4;
  className?: string;
}

/** Card for a differentiator, service, value or contact channel: icon (or number), title and text. */
export function FeatureCard({ title, children, icon, number, eyebrow, action, format: format = 'vertical', level: level = 3, className }: FeatureCardProps) {
  const Title = `h${level}` as 'h2' | 'h3' | 'h4';
  return (
    <article className={cx('kl-feature', `kl-feature--${format}`, className)}>
      {icon ? (
        <span className="kl-feature-icon" aria-hidden="true">
          <Icon icon={icon} />
        </span>
      ) : number ? (
        <span className="kl-feature-num" aria-hidden="true">
          {number}
        </span>
      ) : null}
      <div className="kl-feature-text">
        {eyebrow && <div className="kl-feature-over">{eyebrow}</div>}
        <Title className="kl-feature-title">{title}</Title>
        {children && <div className="kl-feature-desc">{children}</div>}
        {action && <div className="kl-feature-action">{action}</div>}
      </div>
    </article>
  );
}
