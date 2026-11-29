import type { InputHTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { useFieldIds } from '../Field/Field';
import './CheckboxField.css';

export interface CheckboxFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'checked' | 'defaultChecked' | 'className' | 'value' | 'onChange'> {
  label?: string;
  value?: boolean;
  onChange?: (value: boolean) => void;
  /** `box` = checkbox · `switch` = toggle switch. */
  appearance?: 'box' | 'switch';
  tooltip?: string;
  error?: string;
  required?: boolean;
  className?: string;
}

export function CheckboxField({
  label: labelText,
  value,
  onChange,
  appearance: appearance = 'box',
  tooltip,
  error,
  required,
  className,
  id: externalId,
  ...rest
}: CheckboxFieldProps) {
  const { id, msgId } = useFieldIds(externalId);
  return (
    <div className={cx('kl-check-wrap', className)}>
      <label className={cx('kl-check', appearance === 'switch' && 'kl-check--key')}>
        <input
          id={id}
          type="checkbox"
          className="kl-check-in"
          role={appearance === 'switch' ? 'switch' : undefined}
          checked={value}
          onChange={(e) => {
            onChange?.(e.target.checked);
          }}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || tooltip ? msgId : undefined}
          {...rest}
        />
        <span className="kl-check-visual" aria-hidden="true" />
        {labelText && (
          <span className="kl-check-label">
            {labelText}
            {required && <span className="kl-field-required" aria-hidden="true">*</span>}
          </span>
        )}
      </label>
      {error ? (
        <span className="kl-field-msg kl-field-msg--danger" role="alert" id={msgId}>{error}</span>
      ) : tooltip ? (
        <span className="kl-field-msg kl-field-msg--tooltip" id={msgId}>{tooltip}</span>
      ) : null}
    </div>
  );
}
