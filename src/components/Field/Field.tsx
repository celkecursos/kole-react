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

interface ValidationOptions {
  value: string;
  /** Field format rule: message, or `''` if valid. */
  validate?: (value: string) => string;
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
export function useFieldValidation({ value, validate, required, error, warning }: ValidationOptions) {
  const t = useMessages();
  const attempts = useContext(RevealFieldsCtx);
  const [touched, setTouched] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const empty = !value?.trim();
  const format = !empty && validate ? validate(value) : '';
  const visible = revealed || attempts > 0;

  let finalError = error;
  let finalWarning = warning;
  if (!finalError) {
    if (empty && required && visible) finalError = t.common.requiredField;
    else if (format && touched && visible) finalError = format;
    else if (format && !touched && !finalWarning) finalWarning = interpolate(t.validation.kept, { message: format });
  }

  return {
    error: finalError || undefined,
    warning: finalWarning || undefined,
    /** Call it on the user's real typing/gesture event. */
    onInteract: () => setTouched(true),
    /** Call it on the control's blur. */
    onLeave: () => touched && setRevealed(true),
  };
}

/** Stable ids of the field and its associated message (aria-describedby). */
export function useFieldIds(externalId?: string) {
  const generated = useId();
  const id = externalId ?? `kl-${generated.replace(/:/g, '')}`;
  return { id, msgId: `${id}-msg` };
}

export function descriptionOf(p: Pick<FieldBaseProps, 'error' | 'warning' | 'tooltip'>, msgId: string) {
  return p.error || p.warning || p.tooltip ? msgId : undefined;
}

/**
 * Field frame: label, required asterisk, error/warning/hint.
 * Wraps any control — the library's fields already use it inside.
 */
export function Field({
  label: labelText,
  tooltip,
  error,
  warning,
  required,
  variant: variant = 'field',
  className,
  htmlFor,
  msgId,
  children,
}: FieldProps) {
  const inline = variant === 'inline';
  const labelRef = useRef<HTMLLabelElement>(null);
  const [labelWidth, setLabelWidth] = useState(0);

  // inline, the label overlaps: the value is indented by its measured width
  useLayoutEffect(() => {
    if (!inline || !labelRef.current) return;
    const el = labelRef.current;
    const measure = () => setLabelWidth(el.offsetWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [inline, labelText]);

  const style = inline ? ({ '--rotulo-w': `${labelWidth}px` } as CSSProperties) : undefined;

  return (
    <div
      className={cx('kl-field', inline && 'kl-field--inline', inline && error && 'is-invalid', className)}
      style={style}
      title={inline ? error || warning || undefined : undefined}
    >
      {labelText &&
        (inline ? (
          <label ref={labelRef} className="kl-field-label-inline" htmlFor={htmlFor}>
            {labelText}
            {required && <span className="kl-field-required" aria-hidden="true">*</span>}:
          </label>
        ) : (
          <label className="kl-field-label" htmlFor={htmlFor}>
            <span className="kl-field-label-text">{labelText}</span>
            {required && <span className="kl-field-required" aria-hidden="true">*</span>}
          </label>
        ))}

      <div className="kl-field-ctl">{children}</div>

      {inline ? (
        error ? (
          <>
            <Icon icon="circle-alert" className="kl-field-icon-danger" />
            <span className="kl-sr" role="alert" id={msgId}>{error}</span>
          </>
        ) : warning ? (
          <>
            <Icon icon="triangle-alert" className="kl-field-icon-warning" />
            <span className="kl-sr" id={msgId}>{warning}</span>
          </>
        ) : tooltip ? (
          <span className="kl-sr" id={msgId}>{tooltip}</span>
        ) : null
      ) : error ? (
        <span className="kl-field-msg kl-field-msg--danger" role="alert" id={msgId}>{error}</span>
      ) : warning ? (
        <span className="kl-field-msg kl-field-msg--warning" id={msgId}>
          <Icon icon="triangle-alert" />
          <span>{warning}</span>
        </span>
      ) : tooltip ? (
        <span className="kl-field-msg kl-field-msg--tooltip" id={msgId}>{tooltip}</span>
      ) : null}
    </div>
  );
}
