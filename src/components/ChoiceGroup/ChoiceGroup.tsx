import { useRef, type KeyboardEvent } from 'react';
import { cx } from '../../utils/cx';
import type { Option } from '../../utils/types';
import { Field, descriptionOf, useFieldIds, type FieldBaseProps } from '../Field/Field';
import './ChoiceGroup.css';

export interface ChoiceGroupProps<V = string> extends Omit<FieldBaseProps, 'variant' | 'warning'> {
  options: Option<V>[];
  value?: V | null;
  onChange?: (value: V) => void;
  /** `segmented` = joined buttons · `radio` = list of dots. */
  appearance?: 'segmented' | 'radio';
  disabled?: boolean;
  ariaLabel?: string;
  id?: string;
}

/** Single choice among a few options (radiogroup). */
export function ChoiceGroup<V = string>({
  label,
  tooltip,
  error,
  required,
  className,
  options,
  value,
  onChange,
  appearance: appearance = 'segmented',
  disabled = false,
  ariaLabel,
  id: externalId,
}: ChoiceGroupProps<V>) {
  const { id, msgId } = useFieldIds(externalId);
  const group = useRef<HTMLDivElement>(null);
  const selectedIdx = options.findIndex((o) => Object.is(o.value, value));
  const focusIdx = selectedIdx >= 0 ? selectedIdx : 0;

  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    let j = i;
    for (let n = 0; n < options.length; n++) {
      j = (j + step + options.length) % options.length;
      if (!options[j].disabled) break;
    }
    onChange?.(options[j].value);
    group.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[j]?.focus();
  };

  return (
    <Field label={label} tooltip={tooltip} error={error} required={required} className={cx('kl-choice-field', className)} msgId={msgId}>
      <div
        ref={group}
        id={id}
        role="radiogroup"
        className={cx('kl-choice', appearance === 'radio' && 'kl-choice--radio')}
        aria-label={label ?? ariaLabel}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={descriptionOf({ error, tooltip }, msgId)}
      >
        {options.map((o, i) => {
          const on = i === selectedIdx;
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={on}
              className={cx('kl-choice-option', on && 'is-on')}
              tabIndex={i === focusIdx ? 0 : -1}
              disabled={disabled || o.disabled}
              onClick={() => onChange?.(o.value)}
              onKeyDown={(e) => onKeyDown(e, i)}
            >
              {appearance === 'radio' && <span className="kl-choice-dot" aria-hidden="true" />}
              {o.label}
            </button>
          );
        })}
      </div>
    </Field>
  );
}
