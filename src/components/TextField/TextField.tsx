import { forwardRef, type ChangeEvent, type InputHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import { applyMask, MASKS, type Mask } from '../../utils/mask';
import { FIELD_TYPES } from '../../utils/fieldTypes';
import { validatePhone, type FieldType } from '../../utils/validators';
import { Field, descriptionOf, useFieldIds, useFieldValidation, type FieldBaseProps } from '../Field/Field';
import './TextField.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { numberFormat } from '../../i18n/languages';

type NativeInput = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'className' | 'onChange' | 'prefix'>;

export interface TextFieldProps extends FieldBaseProps, NativeInput {
  value?: string;
  onChange?: (value: string) => void;
  /** Icon on the left, inside the field. */
  icon?: IconProp;
  /** Input mask (`0` digit, `A` letter, `S` alphanumeric). */
  mask?: Mask;
  /** Converts the text to UPPERCASE while typing. */
  uppercase?: boolean;
  /** Fixed text before the value (e.g. "R$"). */
  prefix?: ReactNode;
  /** Content after the value (e.g. a magnifier button). */
  suffix?: ReactNode;
  /**
   * Format rule: returns the message, or `''` if valid. The error appears when leaving the field after typing
   * (or when the `Form` saves).
   */
  validate?: (value: string) => string;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  {
    label,
    tooltip,
    error,
    warning,
    required,
    variant = 'field',
    className,
    id: externalId,
    value,
    onChange,
    icon,
    mask,
    uppercase,
    prefix,
    suffix,
    disabled,
    type = 'text',
    validate,
    onBlur,
    ...rest
  },
  ref,
) {
  const { id, msgId } = useFieldIds(externalId);
  const validation = useFieldValidation({ value: value ?? '', validate, required, error, warning });
  error = validation.error;
  warning = validation.warning;
  const inline = variant === 'inline';
  const inFrame = !inline && (prefix !== undefined || suffix !== undefined);

  const onType = (e: ChangeEvent<HTMLInputElement>) => {
    let v = e.target.value;
    if (mask) v = applyMask(v, mask);
    if (uppercase) v = v.toUpperCase();
    if (v !== e.target.value) e.target.value = v;
    validation.onInteract();
    onChange?.(v);
  };

  const input = (
    <input
      ref={ref}
      id={id}
      type={type}
      className={cx('kl-input', (inline || inFrame) && 'kl-input--bare')}
      value={value}
      onChange={onType}
      onBlur={(e) => {
        validation.onLeave();
        onBlur?.(e);
      }}
      disabled={disabled}
      required={required}
      aria-required={required || undefined}
      aria-invalid={error ? true : undefined}
      aria-describedby={descriptionOf({ error, warning, tooltip }, msgId)}
      {...rest}
    />
  );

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
      {inFrame ? (
        <div className={cx('kl-ctl-frame', 'kl-field-frame', error && 'is-invalid', disabled && 'is-disabled')}>
          <Icon icon={icon} className="kl-field-frame-icon" />
          {prefix !== undefined && <span className="kl-field-prefix">{prefix}</span>}
          {input}
          {suffix}
        </div>
      ) : (
        <div className={cx('kl-field-text', inline && 'kl-field-text--inline', !!icon && 'has-icon')}>
          <Icon icon={icon} className="kl-field-text-icon" />
          {input}
        </div>
      )}
    </Field>
  );
});

/* ---------- ready-made fields (Brazilian masks and validation) ---------- */

type Preset = Omit<TextFieldProps, 'mask'>;

/** Builds a typed field from the `FIELD_TYPES` descriptor (mask + placeholder + rule). */
function typedField(type: FieldType, name: string, extra: Partial<TextFieldProps> = {}) {
  const meta = FIELD_TYPES[type];
  const C = forwardRef<HTMLInputElement, Preset>((p, ref) => {
    const t = useMessages();
    const language = useLanguage();
    // only placeholders with words change with the language; format ones (000.000.000-00) stay
    const placeholder = type === 'cpfCnpj' ? t.fields.cpfCnpjPlaceholder : type === 'chassis' ? t.fields.chassisPlaceholder : type === 'email' ? t.fields.emailPlaceholder : meta.placeholder;
    return (
      <TextField
        ref={ref}
        mask={meta.mask}
        placeholder={placeholder}
        uppercase={meta.uppercase}
        validate={(v) => meta.validate(v, language)}
        {...extra}
        {...p}
      />
    );
  });
  C.displayName = name;
  return C;
}

export const CpfField = typedField('cpf', 'CpfField', { inputMode: 'numeric' });
export const CnpjField = typedField('cnpj', 'CnpjField', { inputMode: 'numeric' });
/** CPF or CNPJ: the mask changes with the number of digits. */
export const CpfCnpjField = typedField('cpfCnpj', 'CpfCnpjField', { inputMode: 'numeric' });
export const CepField = typedField('cep', 'CepField', { inputMode: 'numeric' });
export const LicensePlateField = typedField('licensePlate', 'LicensePlateField');
export const EmailField = typedField('email', 'EmailField', {
  type: 'email',
  inputMode: 'email',
  autoComplete: 'email',
  icon: 'mail',
});
/** RENAVAM: 9 to 11 digits. */
export const RenavamField = typedField('renavam', 'RenavamField', { inputMode: 'numeric' });
/** Chassis (VIN): 17 characters, without I, O and Q. */
export const ChassisField = typedField('chassis', 'ChassisField');
/** CNH (driver's license) with DENATRAN check digits. */
export const CnhField = typedField('cnh', 'CnhField', { inputMode: 'numeric' });
/** IMEI with Luhn check. */
export const ImeiField = typedField('imei', 'ImeiField', { inputMode: 'numeric' });

export interface PhoneFieldProps extends Preset {
  /** Restricts to landline (10 digits) or mobile (11). Without `type`, accepts both. */
  type?: 'fixed' | 'mobile';
}

export const PhoneField = forwardRef<HTMLInputElement, PhoneFieldProps>(({ type, ...p }, ref) => {
  const language = useLanguage();
  const [fixed, mobile] = MASKS.phone;
  return (
    <TextField
      ref={ref}
      mask={type === 'fixed' ? fixed : type === 'mobile' ? mobile : [fixed, mobile]}
      inputMode="tel"
      type="tel"
      placeholder={type === 'fixed' ? '(00) 0000-0000' : '(00) 00000-0000'}
      validate={(v) => validatePhone(v, type, language)}
      {...p}
    />
  );
});
PhoneField.displayName = 'PhoneField';

/** Date in ISO format (`YYYY-MM-DD`), with the browser's native picker. */
export const DateField = forwardRef<HTMLInputElement, Preset>((p, ref) => (
  <TextField ref={ref} type="date" {...p} />
));
DateField.displayName = 'DateField';

/** Hora `HH:MM`. */
export const TimeField = forwardRef<HTMLInputElement, Preset>((p, ref) => (
  <TextField ref={ref} type="time" {...p} />
));
TimeField.displayName = 'TimeField';

/** Date and time `YYYY-MM-DDTHH:MM`. */
export const DateTimeField = forwardRef<HTMLInputElement, Preset>((p, ref) => (
  <TextField ref={ref} type="datetime-local" {...p} />
));
DateTimeField.displayName = 'DateTimeField';

/* ---------- numeric ---------- */

type NumericPreset = Omit<TextFieldProps, 'mask' | 'value' | 'onChange'> & {
  value?: number | null;
  onChange?: (value: number | null) => void;
};


export type CurrencyFieldProps = NumericPreset & {
  /** ISO 4217 code: `BRL` (default, R$), `USD` (US$), `EUR` (€)… The symbol follows the language. */
  currency?: string;
};

/** The currency symbol in the language (`BRL` → `R$`, `USD` → `US$` in pt-BR or `$` in en, `EUR` → `€`). */
function currencySymbol(language: string, currency: string): string {
  try {
    return new Intl.NumberFormat(language, { style: 'currency', currency }).formatToParts(0).find((p) => p.type === 'currency')?.value ?? currency;
  } catch {
    return currency;
  }
}

/** Money amount (real by default): typed from the right (cents first), like at a cash register. */
export const CurrencyField = forwardRef<HTMLInputElement, CurrencyFieldProps>(function CurrencyField(
  { value, onChange, currency = 'BRL', ...p },
  ref,
) {
  // the language changes the separator (1.234,50 · 1,234.50) and the symbol (US$ · $)
  const language = useLanguage();
  const f = numberFormat(language, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (
    <TextField
      ref={ref}
      inputMode="numeric"
      prefix={currencySymbol(language, currency)}
      placeholder={f.format(0)}
      value={value === null || value === undefined ? '' : f.format(value)}
      onChange={(t) => {
        const digits = t.replace(/\D/g, '');
        onChange?.(digits ? Number(digits) / 100 : null);
      }}
      {...p}
    />
  );
});

/** Integer number (digits only). */
export const IntegerField = forwardRef<HTMLInputElement, NumericPreset>(function IntegerField(
  { value, onChange, ...p },
  ref,
) {
  return (
    <TextField
      ref={ref}
      inputMode="numeric"
      value={value === null || value === undefined ? '' : String(value)}
      onChange={(t) => {
        const digits = t.replace(/\D/g, '');
        onChange?.(digits ? Number(digits) : null);
      }}
      {...p}
    />
  );
});
