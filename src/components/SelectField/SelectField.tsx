import { Icon } from '../../utils/Icon';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { portal } from '../../utils/portal';
import { cx } from '../../utils/cx';
import { matchRange, normalize } from '../../utils/text';
import type { Option } from '../../utils/types';
import { useClickOutside } from '../../utils/useClickOutside';
import { useFloatingPosition } from '../../utils/useFloatingPosition';
import { Field, descriptionOf, useFieldIds, type FieldBaseProps } from '../Field/Field';
import './SelectField.css';
import { useMessages } from '../../i18n/context';

interface BaseSelectProps<V> extends FieldBaseProps {
  options: Option<V>[];
  placeholder?: string;
  /**
   * Typing filters the options (the matching part is underlined). `true`: you type in the field
   * itself · `'panel'`: the field stays closed and a search box opens at the top of the list
   * (good for long lists of codes and descriptions).
   */
  withSearch?: boolean | 'panel';
  /** Shows the "×" to clear when there's a value. */
  clearButton?: boolean;
  disabled?: boolean;
  id?: string;
}

export interface SelectFieldProps<V = string> extends BaseSelectProps<V> {
  value?: V | null;
  onChange?: (value: V | null) => void;
}

export interface MultiSelectFieldProps<V = string> extends BaseSelectProps<V> {
  value?: V[];
  onChange?: (value: V[]) => void;
}


interface InnerProps<V> extends BaseSelectProps<V> {
  multiple: boolean;
  selected: V[];
  toggle: (o: Option<V>) => void;
  clear: () => void;
}

function InnerSelect<V>({
  label,
  tooltip,
  error,
  warning,
  required,
  variant = 'field',
  className,
  id: externalId,
  options,
  placeholder: placeholderProp,
  withSearch = false,
  clearButton = false,
  disabled = false,
  multiple: multi,
  selected,
  toggle,
  clear,
}: InnerProps<V>) {
  const t = useMessages();
  const placeholder = placeholderProp ?? t.common.select;
  const { id, msgId } = useFieldIds(externalId);
  const listId = `${id}-lista`;
  const inline = variant === 'inline';

  const frame = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLDivElement & HTMLInputElement>(null);

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [term, setTerm] = useState('');

  const pos = useFloatingPosition(frame, open);
  const inPanel = withSearch === 'panel';
  const search = useRef<HTMLInputElement>(null);
  const isSelected = (o: Option<V>) => selected.some((v) => Object.is(v, o.value));

  const visible = withSearch && term.trim()
    ? options.filter((o) => normalize(o.label).includes(normalize(term.trim())))
    : options;

  const selectionLabel = options
    .filter(isSelected)
    .map((o) => o.label)
    .join(', ');

  const close = useCallback(() => {
    setOpen(false);
    setTerm('');
    setActive(-1);
  }, []);

  const openList = () => {
    if (disabled) return;
    const idx = options.findIndex(isSelected);
    setActive(idx >= 0 ? idx : 0);
    setOpen(true);
  };

  // search in the panel: it takes the focus when the list opens
  useEffect(() => {
    if (open && inPanel && pos) search.current?.focus({ preventScroll: true });
  }, [open, inPanel, pos]);

  useClickOutside([frame, panel], open, close);

  // keeps the active option visible while navigating by keyboard
  useEffect(() => {
    if (open && active >= 0) document.getElementById(`${id}-op-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active, id]);

  const move = (step: number) => {
    if (!visible.length) return;
    let i = active;
    for (let n = 0; n < visible.length; n++) {
      i = (i + step + visible.length) % visible.length;
      if (!visible[i].disabled) break;
    }
    setActive(i);
  };

  const select = (o: Option<V>) => {
    if (o.disabled) return;
    toggle(o);
    if (!multi) {
      close();
      trigger.current?.focus();
    } else {
      setTerm('');
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (open) move(1);
        else openList();
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (open) move(-1);
        else openList();
        break;
      case 'Home':
        if (open) {
          e.preventDefault();
          setActive(0);
        }
        break;
      case 'End':
        if (open) {
          e.preventDefault();
          setActive(visible.length - 1);
        }
        break;
      case 'Enter':
        e.preventDefault();
        if (open && visible[active]) select(visible[active]);
        else if (!open) openList();
        break;
      case ' ':
        if (withSearch && (!inPanel || e.target === search.current)) break;
        e.preventDefault();
        if (open && visible[active]) select(visible[active]);
        else openList();
        break;
      case 'Escape':
        if (open) {
          e.preventDefault();
          e.stopPropagation();
          close();
          if (inPanel) trigger.current?.focus();
        }
        break;
      case 'Tab':
        if (open) {
          close();
          if (inPanel && e.target === search.current) {
            e.preventDefault();
            trigger.current?.focus();
          }
        }
        break;
    }
  };

  const sharedAria = {
    id,
    role: 'combobox',
    'aria-expanded': open,
    'aria-controls': listId,
    'aria-haspopup': 'listbox' as const,
    'aria-activedescendant': open && active >= 0 ? `${id}-op-${active}` : undefined,
    'aria-required': required || undefined,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': descriptionOf({ error, warning, tooltip }, msgId),
    'aria-disabled': disabled || undefined,
    onKeyDown,
  };

  return (
    <Field
      label={label}
      tooltip={tooltip}
      error={error}
      warning={warning}
      required={required}
      variant={variant}
      className={className}
      htmlFor={id}
      msgId={msgId}
    >
      <div
        ref={frame}
        className={cx('kl-select', 'kl-select--list', !inline && 'kl-ctl-frame', error && 'is-invalid', disabled && 'is-disabled')}
        // a click on the inner border (outside the text, arrow and clear) also opens/closes
        onClick={(e) => {
          if (e.target !== e.currentTarget || disabled) return;
          if (open) close();
          else {
            openList();
            trigger.current?.focus();
          }
        }}
      >
        {withSearch && !inPanel ? (
          <input
            ref={trigger}
            {...sharedAria}
            className="kl-input kl-input--bare kl-select-input"
            aria-autocomplete="list"
            autoComplete="off"
            disabled={disabled}
            placeholder={selectionLabel || placeholder}
            value={open ? term : selectionLabel}
            onChange={(e) => {
              setTerm(e.target.value);
              setActive(0);
              if (!open) setOpen(true);
            }}
            onClick={() => !open && openList()}
          />
        ) : (
          <div
            ref={trigger}
            {...sharedAria}
            tabIndex={disabled ? -1 : 0}
            className="kl-select-trigger"
            onClick={() => (open ? close() : openList())}
          >
            <span className={cx('kl-select-text', !selectionLabel && 'kl-select-placeholder')}>{selectionLabel || placeholder}</span>
          </div>
        )}
        {clearButton && selected.length > 0 && !disabled && (
          <button type="button" className="kl-ctl-suffix" aria-label={t.common.clearSelection} onClick={clear}>
            <Icon icon="x" />
          </button>
        )}
        <button
          type="button"
          className="kl-ctl-suffix kl-select-arrow"
          tabIndex={-1}
          aria-hidden="true"
          disabled={disabled}
          onClick={() => {
            if (open) close();
            else {
              openList();
              trigger.current?.focus();
            }
          }}
        >
          <Icon icon={open ? 'chevron-up' : 'chevron-down'} />
        </button>
      </div>

      {open &&
        pos &&
        portal(
          <div
            ref={panel}
            className="kl-select-panel"
            style={{
              top: pos.top,
              left: pos.left,
              width: pos.width,
              transform: pos.above ? 'translateY(-100%)' : undefined,
            }}
          >
            {inPanel && (
              <div className="kl-select-search">
                <input
                  ref={search}
                  type="text"
                  className="kl-input"
                  aria-label={t.search.placeholder}
                  aria-controls={listId}
                  aria-autocomplete="list"
                  aria-activedescendant={active >= 0 && visible.length ? `${id}-op-${active}` : undefined}
                  autoComplete="off"
                  value={term}
                  onChange={(e) => {
                    setTerm(e.target.value);
                    setActive(0);
                  }}
                  onKeyDown={onKeyDown}
                  onBlur={(e) => {
                    if (!panel.current?.contains(e.relatedTarget as Node) && e.relatedTarget !== trigger.current) close();
                  }}
                />
              </div>
            )}
            <ul id={listId} role="listbox" className="kl-select-list" aria-multiselectable={multi || undefined}>
              {visible.map((o, i) => {
                const sel = isSelected(o);
                return (
                  <li
                    key={i}
                    id={`${id}-op-${i}`}
                    role="option"
                    aria-selected={sel}
                    aria-disabled={o.disabled || undefined}
                    data-active={i === active || undefined}
                    className="kl-select-option"
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => select(o)}
                  >
                    {multi && <span className="kl-select-check" aria-hidden="true" />}
                    <span className="kl-select-label">
                      <Highlight text={o.label} term={withSearch ? term : ''} />
                    </span>
                  </li>
                );
              })}
            </ul>
            {!visible.length && (
              <div className="kl-select-none" role="status">
                {t.search.noResults}
              </div>
            )}
          </div>,
        )}
    </Field>
  );
}

/** The option's text with the searched part underlined (accents and case don't matter). */
function Highlight({ text, term }: { text: string; term: string }) {
  const r = matchRange(text, term);
  if (!r) return <>{text}</>;
  return (
    <>
      {text.slice(0, r[0])}
      <mark className="kl-select-match">{text.slice(r[0], r[1])}</mark>
      {text.slice(r[1])}
    </>
  );
}

/** Single-option select. */
export function SelectField<V = string>({ value, onChange, ...p }: SelectFieldProps<V>) {
  const hasValue = value !== null && value !== undefined;
  return (
    <InnerSelect<V>
      {...p}
      multiple={false}
      selected={hasValue ? [value] : []}
      toggle={(o) => onChange?.(o.value)}
      clear={() => onChange?.(null)}
    />
  );
}

/** Multiple-option select (with checkboxes). */
export function MultiSelectField<V = string>({ value = [], onChange, ...p }: MultiSelectFieldProps<V>) {
  return (
    <InnerSelect<V>
      {...p}
      multiple
      selected={value}
      toggle={(o) =>
        onChange?.(value.some((v) => Object.is(v, o.value)) ? value.filter((v) => !Object.is(v, o.value)) : [...value, o.value])
      }
      clear={() => onChange?.([])}
    />
  );
}
