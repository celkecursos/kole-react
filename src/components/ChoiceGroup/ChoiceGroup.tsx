import { useRef, type KeyboardEvent } from 'react';
import { cx } from '../../utils/cx';
import type { Option } from '../../utils/types';
import { Field, descricaoDe, useFieldIds, type FieldBaseProps } from '../Field/Field';
import './ChoiceGroup.css';

export interface ChoiceGroupProps<V = string> extends Omit<FieldBaseProps, 'variant' | 'warning'> {
  options: Option<V>[];
  value?: V | null;
  onChange?: (valor: V) => void;
  /** `segmented` = botões colados · `radio` = lista de bolinhas. */
  appearance?: 'segmented' | 'radio';
  disabled?: boolean;
  ariaLabel?: string;
  id?: string;
}

/** Escolha única entre poucas opções (radiogroup). */
export function ChoiceGroup<V = string>({
  label: rotulo,
  tooltip: dica,
  error: erro,
  required: obrigatorio,
  className,
  options: opcoes,
  value: valor,
  onChange: aoMudar,
  appearance: aparencia = 'segmented',
  disabled = false,
  ariaLabel,
  id: idExterno,
}: ChoiceGroupProps<V>) {
  const { id, msgId } = useFieldIds(idExterno);
  const grupo = useRef<HTMLDivElement>(null);
  const idxSel = opcoes.findIndex((o) => Object.is(o.value, valor));
  const idxFoco = idxSel >= 0 ? idxSel : 0;

  const aoTeclar = (e: KeyboardEvent, i: number) => {
    const passo = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!passo) return;
    e.preventDefault();
    let j = i;
    for (let n = 0; n < opcoes.length; n++) {
      j = (j + passo + opcoes.length) % opcoes.length;
      if (!opcoes[j].disabled) break;
    }
    aoMudar?.(opcoes[j].value);
    grupo.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[j]?.focus();
  };

  return (
    <Field label={rotulo} tooltip={dica} error={erro} required={obrigatorio} className={cx('kl-choice-field', className)} msgId={msgId}>
      <div
        ref={grupo}
        id={id}
        role="radiogroup"
        className={cx('kl-choice', aparencia === 'radio' && 'kl-choice--radio')}
        aria-label={rotulo ?? ariaLabel}
        aria-required={obrigatorio || undefined}
        aria-invalid={erro ? true : undefined}
        aria-describedby={descricaoDe({ error: erro, tooltip: dica }, msgId)}
      >
        {opcoes.map((o, i) => {
          const on = i === idxSel;
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={on}
              className={cx('kl-choice-option', on && 'is-on')}
              tabIndex={i === idxFoco ? 0 : -1}
              disabled={disabled || o.disabled}
              onClick={() => aoMudar?.(o.value)}
              onKeyDown={(e) => aoTeclar(e, i)}
            >
              {aparencia === 'radio' && <span className="kl-choice-dot" aria-hidden="true" />}
              {o.label}
            </button>
          );
        })}
      </div>
    </Field>
  );
}
