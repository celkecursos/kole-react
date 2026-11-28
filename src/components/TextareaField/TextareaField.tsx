import { forwardRef, type ChangeEvent, type TextareaHTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { Field, descricaoDe, useFieldIds, type FieldBaseProps } from '../Field/Field';
import './TextareaField.css';

type TextareaNativo = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'className' | 'onChange'>;

export interface TextareaFieldProps extends Omit<FieldBaseProps, 'variant'>, TextareaNativo {
  value?: string;
  onChange?: (valor: string) => void;
  /** With `maxLength`, shows the `n/máx` counter in the corner. */
  counter?: boolean;
}

export const TextareaField = forwardRef<HTMLTextAreaElement, TextareaFieldProps>(function CampoTextarea(
  { label: rotulo, tooltip: dica, error: erro, warning: aviso, required: obrigatorio, className, id: idExterno, value: valor, onChange: aoMudar, maxLength, counter: contador = true, rows = 3, ...resto },
  ref,
) {
  const { id, msgId } = useFieldIds(idExterno);
  const comContador = contador && !!maxLength;
  const tamanho = valor?.length ?? 0;
  const pct = maxLength ? tamanho / maxLength : 0;

  const aoDigitar = (e: ChangeEvent<HTMLTextAreaElement>) => {
    aoMudar?.(e.target.value);
  };

  return (
    <Field label={rotulo} tooltip={dica} error={erro} warning={aviso} required={obrigatorio} className={className} htmlFor={id} msgId={msgId}>
      <div className="kl-textarea">
        <textarea
          ref={ref}
          id={id}
          rows={rows}
          className={cx('kl-input', comContador && 'kl-textarea--counter')}
          value={valor}
          onChange={aoDigitar}
          maxLength={maxLength}
          required={obrigatorio}
          aria-required={obrigatorio || undefined}
          aria-invalid={erro ? true : undefined}
          aria-describedby={descricaoDe({ error: erro, warning: aviso, tooltip: dica }, msgId)}
          {...resto}
        />
        {comContador && (
          <span
            className={cx('kl-textarea-counter', pct >= 1 ? 'is-err' : pct >= 0.9 && 'is-warn')}
            aria-hidden="true"
          >
            {tamanho}/{maxLength}
          </span>
        )}
      </div>
    </Field>
  );
});
