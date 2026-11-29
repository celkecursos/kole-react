import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import type { Severity } from '../../utils/types';
import './Badge.css';

/** Same colors as `Alert`: severities + `primary` (blue) and `featured` (orange). */
export type BadgeColor = Severity | 'primary' | 'accent';

export interface BadgeProps {
  color?: BadgeColor;
  /**
   * `solid` (default) · `soft` = light background · `outline` = border only · `gradient` · `inverse` =
   * surface background with colored text (to use inside a solid button of the same color).
   */
  appearance?: 'solid' | 'soft' | 'outline' | 'gradient' | 'inverse';
  /** `pill` = fully rounded corners. */
  format?: 'default' | 'pill';
  /** `inherit` = follows the size of the surrounding text (headings). */
  size?: 'small' | 'medium' | 'inherit';
  icon?: IconProp;
  /** Badge text (or use `children`). */
  label?: ReactNode;
  children?: ReactNode;
  className?: string;
}

/** Short label: count, "new" tag, category. */
export function Badge({ color: color = 'primary', appearance: appearance = 'solid', format: format = 'default', size: size = 'small', icon, label, children, className }: BadgeProps) {
  return (
    <span
      className={cx('kl-badge', `kl-badge--${appearance}`, format === 'pill' && 'kl-badge--pill', `kl-badge--${size}`, className)}
      data-color={color}
    >
      <Icon icon={icon} />
      {label}
      {children}
    </span>
  );
}

export interface WithBadgeProps {
  /** Element that receives the badge (avatar, button, icon). */
  children: ReactNode;
  /** Count or text in the corner; with `dot`, it's ignored. */
  content?: ReactNode;
  /** Above this it becomes "N+" (numbers only; default: 99). */
  max?: number;
  /** Just a dot (e.g. "online", "unread"). */
  dot?: boolean;
  color?: BadgeColor;
  /** Badge corner (default: top right). */
  position?: 'top-right' | 'bottom-right' | 'top-left' | 'bottom-left';
  /** Text for screen readers (e.g. "99 unread messages"). */
  description?: string;
  className?: string;
}

/** Positions a badge (or dot) in the corner of another element. */
export function WithBadge({ children, content, max = 99, dot: dot = false, color: color = 'danger', position: position = 'top-right', description, className }: WithBadgeProps) {
  const empty = content === undefined || content === null || content === false || content === '';
  const text = typeof content === 'number' && content > max ? `${max}+` : content;
  return (
    <span className={cx('kl-with-badge', className)}>
      {children}
      {(dot || !empty) && (
        <span className={cx('kl-with-badge-brand', `is-${position}`, dot ? 'kl-with-badge-dot' : 'kl-badge kl-badge--solid kl-badge--pill kl-badge--small')} data-color={color}>
          {!dot && text}
          {description && <span className="kl-sr">{description}</span>}
        </span>
      )}
    </span>
  );
}
