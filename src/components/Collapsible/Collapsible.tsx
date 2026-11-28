import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import './Collapsible.css';

export interface CollapsibleProps {
  open: boolean;
  children: ReactNode;
  /** `vertical` (padrão) anima a altura; `horizontal`, a largura. */
  orientation?: 'vertical' | 'horizontal';
  id?: string;
  className?: string;
}

/**
 * Mostra/esconde o conteúdo com animação. Fechado, o conteúdo sai da ordem de
 * foco e do leitor de tela (`inert`).
 */
export function Collapsible({ open: aberto, children, orientation: orientacao = 'vertical', id, className }: CollapsibleProps) {
  return (
    <div id={id} className={cx('kl-collapsible', orientacao === 'horizontal' && 'kl-collapsible--horizontal', aberto && 'is-aberto', className)} inert={!aberto}>
      <div className="kl-collapsible-inner">{children}</div>
    </div>
  );
}
