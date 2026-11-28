import { Icon } from '../../utils/Icon';
import { createContext, useContext, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import './Field.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

/** Props shared by every form field. */
export interface FieldBaseProps {
  label?: string;
  /** Help text below the field. */
  tooltip?: string;
  /** Error message (paints the field red). */
  error?: string;
  /** Non-blocking warning (amber). */
  warning?: string;
  required?: boolean;
  /** `field` = label on top · `inline` = pill with the label inside (filter bars). */
  variant?: 'field' | 'inline';
  className?: string;
}

export interface FieldProps extends FieldBaseProps {
  htmlFor?: string;
  msgId?: string;
  children: ReactNode;
}

/**
 * Counter of "save attempts" of the surrounding form. `Form`
 * increments it on every submit; above zero, every field reveals its issue
 * even without having been touched.
 */
export const RevealFieldsCtx = createContext(0);

/** The default text in pt-BR (fields use the active language's). */
export const REQUIRED_MESSAGE = 'Campo obrigatório';

interface OpcoesValidacao {
  value: string;
  /** Field format rule: message, or `''` if valid. */
  validate?: (valor: string) => string;
  required?: boolean;
  /** Error coming from the app — always wins. */
  error?: string;
  warning?: string;
}

/**
 * Issue display rule:
 * - the error only shows when LEAVING the field after the user changed it, or
 *   when the form tries to save;
 * - a value received from outside (record load) that doesn't match the format
 *   is NOT reformatted nor rejected: it becomes a non-blocking amber warning.
 */
export function useFieldValidation({ value: valor, validate: validar, required: obrigatorio, error: erro, warning: aviso }: OpcoesValidacao) {
  const t = useMessages();
  const tentativas = useContext(RevealFieldsCtx);
  const [mexido, setMexido] = useState(false);
  const [revelado, setRevelado] = useState(false);

  const vazio = !valor?.trim();
  const formato = !vazio && validar ? validar(valor) : '';
  const visivel = revelado || tentativas > 0;

  let erroFinal = erro;
  let avisoFinal = aviso;
  if (!erroFinal) {
    if (vazio && obrigatorio && visivel) erroFinal = t.comum.campoObrigatorio;
    else if (formato && mexido && visivel) erroFinal = formato;
    else if (formato && !mexido && !avisoFinal) avisoFinal = interpolate(t.validacao.mantido, { mensagem: formato });
  }

  return {
    erro: erroFinal || undefined,
    aviso: avisoFinal || undefined,
    /** Call it on the user's real typing/gesture event. */
    aoInteragir: () => setMexido(true),
    /** Call it on the control's blur. */
    aoSair: () => mexido && setRevelado(true),
  };
}

/** Stable ids of the field and its associated message (aria-describedby). */
export function useFieldIds(idExterno?: string) {
  const gerado = useId();
  const id = idExterno ?? `kl-${gerado.replace(/:/g, '')}`;
  return { id, msgId: `${id}-msg` };
}

export function descricaoDe(p: Pick<FieldBaseProps, 'error' | 'warning' | 'tooltip'>, msgId: string) {
  return p.error || p.warning || p.tooltip ? msgId : undefined;
}

/**
 * Field frame: label, required asterisk, error/warning/hint.
 * Wraps any control — the library's fields already use it inside.
 */
export function Field({
  label: rotulo,
  tooltip: dica,
  error: erro,
  warning: aviso,
  required: obrigatorio,
  variant: variante = 'field',
  className,
  htmlFor,
  msgId,
  children,
}: FieldProps) {
  const inline = variante === 'inline';
  const rotuloRef = useRef<HTMLLabelElement>(null);
  const [rotuloW, setRotuloW] = useState(0);

  // inline, the label overlaps: the value is indented by its measured width
  useLayoutEffect(() => {
    if (!inline || !rotuloRef.current) return;
    const el = rotuloRef.current;
    const medir = () => setRotuloW(el.offsetWidth);
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [inline, rotulo]);

  const estilo = inline ? ({ '--rotulo-w': `${rotuloW}px` } as CSSProperties) : undefined;

  return (
    <div
      className={cx('kl-field', inline && 'kl-field--inline', inline && erro && 'is-invalid', className)}
      style={estilo}
      title={inline ? erro || aviso || undefined : undefined}
    >
      {rotulo &&
        (inline ? (
          <label ref={rotuloRef} className="kl-field-label-inline" htmlFor={htmlFor}>
            {rotulo}
            {obrigatorio && <span className="kl-field-required" aria-hidden="true">*</span>}:
          </label>
        ) : (
          <label className="kl-field-label" htmlFor={htmlFor}>
            <span className="kl-field-label-text">{rotulo}</span>
            {obrigatorio && <span className="kl-field-required" aria-hidden="true">*</span>}
          </label>
        ))}

      <div className="kl-field-ctl">{children}</div>

      {inline ? (
        erro ? (
          <>
            <Icon icon="circle-alert" className="kl-field-icon-danger" />
            <span className="kl-sr" role="alert" id={msgId}>{erro}</span>
          </>
        ) : aviso ? (
          <>
            <Icon icon="triangle-alert" className="kl-field-icon-warning" />
            <span className="kl-sr" id={msgId}>{aviso}</span>
          </>
        ) : dica ? (
          <span className="kl-sr" id={msgId}>{dica}</span>
        ) : null
      ) : erro ? (
        <span className="kl-field-msg kl-field-msg--danger" role="alert" id={msgId}>{erro}</span>
      ) : aviso ? (
        <span className="kl-field-msg kl-field-msg--warning" id={msgId}>
          <Icon icon="triangle-alert" />
          <span>{aviso}</span>
        </span>
      ) : dica ? (
        <span className="kl-field-msg kl-field-msg--tooltip" id={msgId}>{dica}</span>
      ) : null}
    </div>
  );
}
