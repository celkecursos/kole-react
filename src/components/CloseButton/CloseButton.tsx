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
export function CloseButton({ variant: variante = 'default', size: tamanho = 'medium', label: rotuloProp, className, type = 'button', ...resto }: CloseButtonProps) {
  const t = useMessages();
  const rotulo = rotuloProp ?? t.comum.fechar;
  return (
    <button
      type={type}
      className={cx('kl-close', variante === 'light' && 'kl-close--light', tamanho === 'small' && 'kl-close--small', className)}
      aria-label={rotulo}
      title={rotulo}
      {...resto}
    >
      <Icon icon="x" />
    </button>
  );
}
