import type { ButtonHTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import './CloseButton.css';
import { useMessages } from '../../i18n/context';

export interface CloseButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** `light` = for dark backgrounds. */
  variant?: 'default' | 'light';
  size?: 'small' | 'medium';
  /** Name for screen readers (default: "Fechar"). */
  label?: string;
}

/** The closing × (notices, dialogs, panels), with an accessible name. */
export function CloseButton({ variant: variant = 'default', size: size = 'medium', label: labelProp, className, type = 'button', ...rest }: CloseButtonProps) {
  const t = useMessages();
  const label = labelProp ?? t.common.close;
  return (
    <button
      type={type}
      className={cx('kl-close', variant === 'light' && 'kl-close--light', size === 'small' && 'kl-close--small', className)}
      aria-label={label}
      title={label}
      {...rest}
    >
      <Icon icon="x" />
    </button>
  );
}
