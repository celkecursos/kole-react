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
  icon: icone,
  label: rotulo,
  severity: severidade = 'neutral',
  loading: carregando = false,
  disabled,
  className,
  type = 'button',
  ...resto
}: RowActionProps) {
  return (
    <Tooltip text={rotulo}>
      <button
        type={type}
        className={cx('kl-row-action', severidade !== 'neutral' && `kl-row-action--${severidade}`, className)}
        aria-label={rotulo}
        aria-busy={carregando || undefined}
        disabled={disabled || carregando}
        {...resto}
      >
        {carregando ? <Icon icon="loader-circle" rotate /> : <Icon icon={icone} />}
      </button>
    </Tooltip>
  );
}
