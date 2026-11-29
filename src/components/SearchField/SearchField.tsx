import { Icon } from '../../utils/Icon';
import { useCallback, useContext, useEffect, useRef, useState, type KeyboardEvent, type Key } from 'react';
import { portal } from '../../utils/portal';
import { cx } from '../../utils/cx';
import { useAsyncSearch, SEARCH_DELAY_MS } from '../../utils/useAsyncSearch';
import { useClickOutside } from '../../utils/useClickOutside';
import { useFloatingPosition } from '../../utils/useFloatingPosition';
import { Field, descriptionOf, RevealFieldsCtx, useFieldIds, type FieldBaseProps } from '../Field/Field';
import '../SelectField/SelectField.css';
import './SearchField.css';
import { useMessages } from '../../i18n/context';

export interface SearchFieldProps<T> extends FieldBaseProps {
  /** The module's search: term → records. */
  search: (term: string) => Promise<T[]>;
  /** Record text (in the field and on each row of the panel). */
  toLabel: (item: T) => string;
  /** Optional secondary line in the panel (e.g. CPF, department). */
  toDetail?: (item: T) => string | undefined;
  /** Key of each result (default: `item.id` or the label). */
  getKey?: (item: T) => Key;
  /** The chosen RECORD — typed text without a choice is not a value. */
  value?: T | null;
  onChange?: (value: T | null) => void;
  /** Minimum number of characters to search (default: 1). */
  min?: number;
  delay?: number;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  /** Message when the search finds nothing. */
  emptyText?: string;
}

/**
 * Autocomplete with server-side search: the canonical way to search and link
 * an entity (person, employee, supplier…) too large to load whole.
 */
export function SearchField<T>({
  label,
  tooltip,
  error,
  warning,
  required,
  variant: variant = 'field',
  className,
  id: externalId,
  search,
  toLabel: targetLabelOf,
  toDetail,
  getKey: key = (i) => ((i as { id?: Key }).id ?? targetLabelOf(i)) as Key,
  value: value = null,
  onChange,
  min: min = 1,
  delay: delay = SEARCH_DELAY_MS,
  placeholder: placeholderProp,
  disabled = false,
  emptyText: emptyTextProp,
}: SearchFieldProps<T>) {
  const t = useMessages();
  const placeholder = placeholderProp ?? t.common.searchEllipsis;
  const emptyText = emptyTextProp ?? t.search.noResults;
  const { id, msgId } = useFieldIds(externalId);
  const listId = `${id}-lista`;
  const inline = variant === 'inline';
  const frame = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const [editing, setEditing] = useState(false);
  const [active, setActive] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const attempts = useContext(RevealFieldsCtx);

  const { term, setTerm, results, loading } = useAsyncSearch({ search, active: editing, min, delay });
  const open = editing && term.trim().length >= min;
  const pos = useFloatingPosition(frame, open);

  const close = useCallback(() => {
    setEditing(false);
    setTerm('');
  }, [setTerm]);
  useClickOutside([frame, panel], editing, close);

  useEffect(() => setActive(0), [results]);
  useEffect(() => {
    if (open) document.getElementById(`${id}-op-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active, id]);

  const select = (item: T) => {
    onChange?.(item);
    close();
    input.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' && open) {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp' && open) {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && open && results[active]) {
      e.preventDefault();
      select(results[active]);
    } else if (e.key === 'Escape' && editing) {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === 'Tab') {
      close();
    }
  };

  const finalError = error || (required && !value && (revealed || attempts > 0) ? t.common.requiredField : undefined);

  return (
    <Field
      label={label}
      tooltip={tooltip}
      error={finalError}
      warning={warning}
      required={required}
      variant={variant}
      className={className}
      htmlFor={id}
      msgId={msgId}
    >
      <div ref={frame} className={cx('kl-select', !inline && 'kl-ctl-frame', finalError && 'is-invalid', disabled && 'is-disabled')}>
        <Icon icon="search" className="kl-search-field-icon" />
        <input
          ref={input}
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && results.length ? `${id}-op-${active}` : undefined}
          aria-required={required || undefined}
          aria-invalid={finalError ? true : undefined}
          aria-describedby={descriptionOf({ error: finalError, warning, tooltip }, msgId)}
          autoComplete="off"
          className="kl-input kl-input--bare kl-select-input"
          disabled={disabled}
          placeholder={placeholder}
          value={editing ? term : value ? targetLabelOf(value) : ''}
          onChange={(e) => {
            setEditing(true);
            setTerm(e.target.value);
            // the typed text no longer matches the chosen record
            if (value) onChange?.(null);
          }}
          onKeyDown={onKeyDown}
          onBlur={() => setRevealed(true)}
        />
        {loading && editing && (
          <span role="status" className="kl-search-field-loading">
            <Icon icon="loader-circle" rotate />
            <span className="kl-sr">{t.common.searching}</span>
          </span>
        )}
        {value && !disabled && !editing && (
          <button type="button" className="kl-ctl-suffix" aria-label={t.common.clearSelection} onClick={() => onChange?.(null)}>
            <Icon icon="x" />
          </button>
        )}
      </div>

      {open &&
        pos &&
        portal(
          <div
            ref={panel}
            className="kl-select-panel"
            style={{ top: pos.top, left: pos.left, width: pos.width, transform: pos.above ? 'translateY(-100%)' : undefined }}
          >
            <ul id={listId} role="listbox" className="kl-select-list" aria-busy={loading || undefined}>
              {results.map((item, i) => (
                <li
                  key={key(item)}
                  id={`${id}-op-${i}`}
                  role="option"
                  aria-selected={i === active}
                  data-active={i === active || undefined}
                  className="kl-select-option kl-search-field-option"
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => select(item)}
                >
                  <span>{targetLabelOf(item)}</span>
                  {toDetail?.(item) && <span className="kl-search-field-detail">{toDetail(item)}</span>}
                </li>
              ))}
            </ul>
            {!results.length && (
              <div className="kl-select-none" role="status">
                {loading ? t.common.searchingEllipsis : emptyText}
              </div>
            )}
          </div>,
        )}
    </Field>
  );
}
