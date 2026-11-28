import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import './Collapsible.css';

export interface CollapsibleProps {
  open: boolean;
  children: ReactNode;
  /** `vertical` (default) animates the height; `horizontal`, the width. */
  orientation?: 'vertical' | 'horizontal';
  id?: string;
  className?: string;
}

/**
 * Shows/hides content with animation. When closed, the content leaves the focus
 * order and the screen reader (`inert`).
 */
export function Collapsible({ open: aberto, children, orientation: orientacao = 'vertical', id, className }: CollapsibleProps) {
  return (
    <div id={id} className={cx('kl-collapsible', orientacao === 'horizontal' && 'kl-collapsible--horizontal', aberto && 'is-aberto', className)} inert={!aberto}>
      <div className="kl-collapsible-inner">{children}</div>
    </div>
  );
}
