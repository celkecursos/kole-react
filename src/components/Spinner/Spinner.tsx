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

const ESCALA: Record<string, string> = { small: '1rem', medium: '1.75rem', large: '2.75rem' };

/** Inline activity indicator (spinner). To wait on a whole section, use `Loading`. */
export function Spinner({ type: tipo = 'ring', color: cor = 'primary', size: tamanho = 'medium', label: rotuloProp, showLabel: mostrarRotulo = false, className }: SpinnerProps) {
  const t = useMessages();
  const rotulo = rotuloProp ?? t.comum.carregandoReticencias;
  return (
    <span
      role="status"
      className={cx('kl-spinner', `kl-spinner--${tipo}`, cor !== 'primary' && `kl-spinner--${cor}`, className)}
      style={{ '--gir-tam': ESCALA[tamanho] ?? tamanho } as CSSProperties}
    >
      <span className="kl-spinner-shape" aria-hidden="true">
        {tipo === 'dots' && (
          <>
            <span />
            <span />
            <span />
          </>
        )}
      </span>
      <span className={mostrarRotulo ? 'kl-spinner-label' : 'kl-sr'}>{rotulo}</span>
    </span>
  );
}
