import type { ButtonHTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import './CloseButton.css';
import { useMessages } from '../../i18n/context';

export interface CloseButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** `light` = para fundos escuros. */
  variant?: 'default' | 'light';
  size?: 'small' | 'medium';
  /** Nome para leitor de tela (padrão: "Fechar"). */
  label?: string;
}

/** O × de fechar (avisos, diálogos, painéis), com o nome acessível. */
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
