import { forwardRef, type ChangeEvent, type TextareaHTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { Field, descriptionOf, useFieldIds, type FieldBaseProps } from '../Field/Field';
import './TextareaField.css';

type NativeTextarea = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'className' | 'onChange'>;

export interface TextareaFieldProps extends Omit<FieldBaseProps, 'variant'>, NativeTextarea {
  value?: string;
  onChange?: (value: string) => void;
  /** With `maxLength`, shows the `n/máx` counter in the corner. */
  counter?: boolean;
}

export const TextareaField = forwardRef<HTMLTextAreaElement, TextareaFieldProps>(function TextareaField(
  { label, tooltip, error, warning, required, className, id: externalId, value, onChange, maxLength, counter: counter = true, rows = 3, ...rest },
  ref,
) {
  const { id, msgId } = useFieldIds(externalId);
  const withCounter = counter && !!maxLength;
  const size = value?.length ?? 0;
  const pct = maxLength ? size / maxLength : 0;

  const onType = (e: ChangeEvent<HTMLTextAreaElement>) => {
    onChange?.(e.target.value);
  };

  return (
    <Field label={label} tooltip={tooltip} error={error} warning={warning} required={required} className={className} htmlFor={id} msgId={msgId}>
      <div className="kl-textarea">
        <textarea
          ref={ref}
          id={id}
          rows={rows}
          className={cx('kl-input', withCounter && 'kl-textarea--counter')}
          value={value}
          onChange={onType}
          maxLength={maxLength}
          required={required}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={descriptionOf({ error, warning, tooltip }, msgId)}
          {...rest}
        />
        {withCounter && (
          <span
            className={cx('kl-textarea-counter', pct >= 1 ? 'is-danger' : pct >= 0.9 && 'is-warning')}
            aria-hidden="true"
          >
            {size}/{maxLength}
          </span>
        )}
      </div>
    </Field>
  );
});
