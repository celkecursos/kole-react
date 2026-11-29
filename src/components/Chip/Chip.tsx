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

export function Chip({ label, field, onRemove, focusable: focusable = true, className }: ChipProps) {
  const t = useMessages();
  return (
    <span className={cx('kl-chip', className)}>
      {field && <span className="kl-chip-field">{field}:</span>}
      <span className="kl-chip-label">{label}</span>
      {onRemove && (
        <button
          type="button"
          className="kl-chip-remove"
          tabIndex={focusable ? undefined : -1}
          aria-label={interpolate(t.filterBar.removeChip, { name: `${field ? `${field}: ` : ''}${label}` })}
          onClick={onRemove}
        >
          <Icon icon="x" />
        </button>
      )}
    </span>
  );
}
