import type { CSSProperties } from 'react';
import { cx } from '../../utils/cx';
import './Spinner.css';
import { useMessages } from '../../i18n/context';

/** `current` = cor do texto em volta (para usar dentro de botões). */
export type SpinnerColor = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'accent' | 'dark' | 'current';

export interface SpinnerProps {
  /** `ring` = gira · `pulse` = cresce e some · `points` = três pontos piscando. */
  type?: 'ring' | 'pulse' | 'dots';
  color?: SpinnerColor;
  /** Escala pronta, ou qualquer medida CSS (ex.: `'3rem'`). */
  size?: 'small' | 'medium' | 'large' | (string & {});
  /** Texto para leitor de tela (e visível com `showLabel`). */
  label?: string;
  showLabel?: boolean;
  className?: string;
}

const ESCALA: Record<string, string> = { small: '1rem', medium: '1.75rem', large: '2.75rem' };

/** Indicador de atividade em linha (spinner). Para espera de seção inteira, use `Loading`. */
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
