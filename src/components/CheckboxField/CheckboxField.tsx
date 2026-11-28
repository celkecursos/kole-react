import type { InputHTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { useFieldIds } from '../Field/Field';
import './CheckboxField.css';

export interface CheckboxFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'checked' | 'defaultChecked' | 'className' | 'value' | 'onChange'> {
  label?: string;
  value?: boolean;
  onChange?: (valor: boolean) => void;
  /** `box` = checkbox · `switch` = toggle switch. */
  appearance?: 'box' | 'switch';
  tooltip?: string;
  error?: string;
  required?: boolean;
  className?: string;
}

export function CheckboxField({
  label: rotulo,
  value: valor,
  onChange: aoMudar,
  appearance: aparencia = 'box',
  tooltip: dica,
  error: erro,
  required: obrigatorio,
  className,
  id: idExterno,
  ...resto
}: CheckboxFieldProps) {
  const { id, msgId } = useFieldIds(idExterno);
  return (
    <div className={cx('kl-check-wrap', className)}>
      <label className={cx('kl-check', aparencia === 'switch' && 'kl-check--key')}>
        <input
          id={id}
          type="checkbox"
          className="kl-check-in"
          role={aparencia === 'switch' ? 'switch' : undefined}
          checked={valor}
          onChange={(e) => {
            aoMudar?.(e.target.checked);
          }}
          aria-required={obrigatorio || undefined}
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro || dica ? msgId : undefined}
          {...resto}
        />
        <span className="kl-check-visual" aria-hidden="true" />
        {rotulo && (
          <span className="kl-check-label">
            {rotulo}
            {obrigatorio && <span className="kl-field-required" aria-hidden="true">*</span>}
          </span>
        )}
      </label>
      {erro ? (
        <span className="kl-field-msg kl-field-msg--danger" role="alert" id={msgId}>{erro}</span>
      ) : dica ? (
        <span className="kl-field-msg kl-field-msg--tooltip" id={msgId}>{dica}</span>
      ) : null}
    </div>
  );
}
