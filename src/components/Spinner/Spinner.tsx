import type { CSSProperties } from 'react';
import { cx } from '../../utils/cx';
import './Spinner.css';
import { useMessages } from '../../i18n/context';

/** `current` = color of the surrounding text (for use inside buttons). */
export type SpinnerColor = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'accent' | 'dark' | 'current';

export interface SpinnerProps {
  /** `ring` = spins · `pulse` = grows and fades · `points` = three blinking dots. */
  type?: 'ring' | 'pulse' | 'dots';
  color?: SpinnerColor;
  /** Ready scale, or any CSS measure (e.g. `'3rem'`). */
  size?: 'small' | 'medium' | 'large' | (string & {});
  /** Text for screen readers (and visible with `showLabel`). */
  label?: string;
  showLabel?: boolean;
  className?: string;
}

const SCALE: Record<string, string> = { small: '1rem', medium: '1.75rem', large: '2.75rem' };

/** Inline activity indicator (spinner). To wait on a whole section, use `Loading`. */
export function Spinner({ type: type = 'ring', color: color = 'primary', size: size = 'medium', label: labelProp, showLabel: showLabel = false, className }: SpinnerProps) {
  const t = useMessages();
  const label = labelProp ?? t.common.loadingEllipsis;
  return (
    <span
      role="status"
      className={cx('kl-spinner', `kl-spinner--${type}`, color !== 'primary' && `kl-spinner--${color}`, className)}
      style={{ '--gir-tam': SCALE[size] ?? size } as CSSProperties}
    >
      <span className="kl-spinner-shape" aria-hidden="true">
        {type === 'dots' && (
          <>
            <span />
            <span />
            <span />
          </>
        )}
      </span>
      <span className={showLabel ? 'kl-spinner-label' : 'kl-sr'}>{label}</span>
    </span>
  );
}
