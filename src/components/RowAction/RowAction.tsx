import type { ButtonHTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import { Tooltip } from '../Tooltip/Tooltip';
import './RowAction.css';

export interface RowActionProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon: IconProp;
  /** Nome da ação: vira dica e aria-label. */
  label: string;
  /** `primary` = azul · `featured` = laranja · `danger` = vermelho. */
  severity?: 'neutral' | 'primary' | 'accent' | 'danger';
  loading?: boolean;
}

/** Botão-ícone compacto para ações de linha de tabela/card. */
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
