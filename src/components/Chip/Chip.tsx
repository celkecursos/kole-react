import { Icon } from '../../utils/Icon';
import { cx } from '../../utils/cx';
import './Chip.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export interface ChipProps {
  label: string;
  /** Name of what is tagged (e.g. "Protocolo" → PROTOCOLO: 123). */
  field?: string;
  /** Shows the "×" and fires `onRemove`. */
  onRemove?: () => void;
  /** `false` takes the "×" out of the Tab order (chips inside composite controls). */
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
