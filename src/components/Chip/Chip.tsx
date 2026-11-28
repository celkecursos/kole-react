import { Icon } from '../../utils/Icon';
import { cx } from '../../utils/cx';
import './Chip.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export interface ChipProps {
  label: string;
  /** Nome do que está etiquetado (ex.: "Protocolo" → PROTOCOLO: 123). */
  field?: string;
  /** Mostra o "×" e dispara `onRemove`. */
  onRemove?: () => void;
  /** `false` tira o "×" da ordem do Tab (chips dentro de controles compostos). */
  focusable?: boolean;
  className?: string;
}

export function Chip({ label: rotulo, field: campo, onRemove: aoRemover, focusable: focavel = true, className }: ChipProps) {
  const t = useMessages();
  return (
    <span className={cx('kl-chip', className)}>
      {campo && <span className="kl-chip-field">{campo}:</span>}
      <span className="kl-chip-label">{rotulo}</span>
      {aoRemover && (
        <button
          type="button"
          className="kl-chip-remove"
          tabIndex={focavel ? undefined : -1}
          aria-label={interpolate(t.filtros.removerChip, { nome: `${campo ? `${campo}: ` : ''}${rotulo}` })}
          onClick={aoRemover}
        >
          <Icon icon="x" />
        </button>
      )}
    </span>
  );
}
