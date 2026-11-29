import type { ButtonHTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import { Tooltip } from '../Tooltip/Tooltip';
import './RowAction.css';

export interface RowActionProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon: IconProp;
  /** Name of the action: becomes the tooltip and aria-label. */
  label: string;
  /** `primary` = blue · `featured` = orange · `danger` = red. */
  severity?: 'neutral' | 'primary' | 'accent' | 'danger';
  loading?: boolean;
}

/** Compact icon button for table/card row actions. */
export function RowAction({
  icon,
  label,
  severity: severity = 'neutral',
  loading: loading = false,
  disabled,
  className,
  type = 'button',
  ...rest
}: RowActionProps) {
  return (
    <Tooltip text={label}>
      <button
        type={type}
        className={cx('kl-row-action', severity !== 'neutral' && `kl-row-action--${severity}`, className)}
        aria-label={label}
        aria-busy={loading || undefined}
        disabled={disabled || loading}
        {...rest}
      >
        {loading ? <Icon icon="loader-circle" rotate /> : <Icon icon={icon} />}
      </button>
    </Tooltip>
  );
}
