import { forwardRef, type ChangeEvent, type InputHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import { applyMask, MASKS, type Mask } from '../../utils/mask';
import { FIELD_TYPES } from '../../utils/fieldTypes';
import { validatePhone, type FieldType } from '../../utils/validators';
import { Field, descricaoDe, useFieldIds, useFieldValidation, type FieldBaseProps } from '../Field/Field';
import './TextField.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { numberFormat } from '../../i18n/languages';

type InputNativo = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'className' | 'onChange' | 'prefix'>;

export interface TextFieldProps extends FieldBaseProps, InputNativo {
  value?: string;
  onChange?: (valor: string) => void;
  /** Ícone à esquerda, dentro do campo. */
  icon?: IconProp;
  /** Máscara de digitação (`0` dígito, `A` letra, `S` alfanumérico). */
  mask?: Mask;
  /** Converte o texto para CAIXA ALTA enquanto digita. */
  uppercase?: boolean;
  /** Texto fixo antes do valor (ex.: "R$"). */
  prefix?: ReactNode;
  /** Conteúdo após o valor (ex.: botão de lupa). */
  suffix?: ReactNode;
  /**
   * Regra de formato: devolve a mensagem, ou `''` se válido. O erro aparece
   * ao sair do campo depois de digitar (ou ao salvar o `Form`).
   */
  validate?: (valor: string) => string;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function CampoTexto(
  {
    label: rotulo,
    tooltip: dica,
    error: erro,
    warning: aviso,
    required: obrigatorio,
    variant: variante = 'field',
    className,
    id: idExterno,
    value: valor,
    onChange: aoMudar,
    icon: icone,
    mask: mascara,
    uppercase: maiuscula,
    prefix: prefixo,
    suffix: sufixo,
    disabled,
    type = 'text',
    validate: validar,
    onBlur,
    ...resto
  },
  ref,
) {
  const { id, msgId } = useFieldIds(idExterno);
  const validacao = useFieldValidation({ value: valor ?? '', validate: validar, required: obrigatorio, error: erro, warning: aviso });
  erro = validacao.erro;
  aviso = validacao.aviso;
  const inline = variante === 'inline';
  const emMoldura = !inline && (prefixo !== undefined || sufixo !== undefined);

  const aoDigitar = (e: ChangeEvent<HTMLInputElement>) => {
    let v = e.target.value;
    if (mascara) v = applyMask(v, mascara);
    if (maiuscula) v = v.toUpperCase();
    if (v !== e.target.value) e.target.value = v;
    validacao.aoInteragir();
    aoMudar?.(v);
  };

  const input = (
    <input
      ref={ref}
      id={id}
      type={type}
      className={cx('kl-input', (inline || emMoldura) && 'kl-input--bare')}
      value={valor}
      onChange={aoDigitar}
      onBlur={(e) => {
        validacao.aoSair();
        onBlur?.(e);
      }}
      disabled={disabled}
      required={obrigatorio}
      aria-required={obrigatorio || undefined}
      aria-invalid={erro ? true : undefined}
      aria-describedby={descricaoDe({ error: erro, warning: aviso, tooltip: dica }, msgId)}
      {...resto}
    />
  );

  return (
    <Field
      label={rotulo}
      tooltip={dica}
      error={erro}
      warning={aviso}
      required={obrigatorio}
      variant={variante}
      className={className}
      htmlFor={id}
      msgId={msgId}
    >
      {emMoldura ? (
        <div className={cx('kl-ctl-frame', 'kl-field-frame', erro && 'is-invalid', disabled && 'is-disabled')}>
          <Icon icon={icone} className="kl-field-frame-icon" />
          {prefixo !== undefined && <span className="kl-field-prefix">{prefixo}</span>}
          {input}
          {sufixo}
        </div>
      ) : (
        <div className={cx('kl-field-text', inline && 'kl-field-text--inline', !!icone && 'tem-icone')}>
          <Icon icon={icone} className="kl-field-text-icon" />
          {input}
        </div>
      )}
    </Field>
  );
});

/* ---------- campos prontos (máscaras e validação brasileiras) ---------- */

type Preset = Omit<TextFieldProps, 'mask'>;

/** Monta um campo tipado a partir do descritor `FIELD_TYPES` (máscara + placeholder + regra). */
function campoTipado(tipo: FieldType, nome: string, extra: Partial<TextFieldProps> = {}) {
  const meta = FIELD_TYPES[tipo];
  const C = forwardRef<HTMLInputElement, Preset>((p, ref) => {
    const t = useMessages();
    const idioma = useLanguage();
    // só os placeholders com palavras mudam com o idioma; os de formato (000.000.000-00) ficam
    const placeholder = tipo === 'cpfCnpj' ? t.campos.placeholderCpfCnpj : tipo === 'chassis' ? t.campos.placeholderChassi : tipo === 'email' ? t.campos.placeholderEmail : meta.placeholder;
    return (
      <TextField
        ref={ref}
        mask={meta.mask}
        placeholder={placeholder}
        uppercase={meta.uppercase}
        validate={(v) => meta.validate(v, idioma)}
        {...extra}
        {...p}
      />
    );
  });
  C.displayName = nome;
  return C;
}

export const CpfField = campoTipado('cpf', 'CampoCpf', { inputMode: 'numeric' });
export const CnpjField = campoTipado('cnpj', 'CampoCnpj', { inputMode: 'numeric' });
/** CPF ou CNPJ: a máscara muda pelo número de dígitos. */
export const CpfCnpjField = campoTipado('cpfCnpj', 'CampoCpfCnpj', { inputMode: 'numeric' });
export const CepField = campoTipado('cep', 'CampoCep', { inputMode: 'numeric' });
export const LicensePlateField = campoTipado('licensePlate', 'CampoPlaca');
export const EmailField = campoTipado('email', 'CampoEmail', {
  type: 'email',
  inputMode: 'email',
  autoComplete: 'email',
  icon: 'mail',
});
/** RENAVAM: 9 a 11 dígitos. */
export const RenavamField = campoTipado('renavam', 'CampoRenavam', { inputMode: 'numeric' });
/** Chassi (VIN): 17 caracteres, sem I, O e Q. */
export const ChassisField = campoTipado('chassis', 'CampoChassi');
/** CNH com dígitos verificadores do DENATRAN. */
export const CnhField = campoTipado('cnh', 'CampoCnh', { inputMode: 'numeric' });
/** IMEI com verificação de Luhn. */
export const ImeiField = campoTipado('imei', 'CampoImei', { inputMode: 'numeric' });

export interface PhoneFieldProps extends Preset {
  /** Restringe a fixo (10 dígitos) ou celular (11). Sem `type`, aceita os dois. */
  type?: 'fixed' | 'mobile';
}

export const PhoneField = forwardRef<HTMLInputElement, PhoneFieldProps>(({ type: tipo, ...p }, ref) => {
  const idioma = useLanguage();
  const [fixo, celular] = MASKS.phone;
  return (
    <TextField
      ref={ref}
      mask={tipo === 'fixed' ? fixo : tipo === 'mobile' ? celular : [fixo, celular]}
      inputMode="tel"
      type="tel"
      placeholder={tipo === 'fixed' ? '(00) 0000-0000' : '(00) 00000-0000'}
      validate={(v) => validatePhone(v, tipo, idioma)}
      {...p}
    />
  );
});
PhoneField.displayName = 'CampoTelefone';

/** Data no formato ISO (`AAAA-MM-DD`), com o seletor nativo do navegador. */
export const DateField = forwardRef<HTMLInputElement, Preset>((p, ref) => (
  <TextField ref={ref} type="date" {...p} />
));
DateField.displayName = 'CampoData';

/** Hora `HH:MM`. */
export const TimeField = forwardRef<HTMLInputElement, Preset>((p, ref) => (
  <TextField ref={ref} type="time" {...p} />
));
TimeField.displayName = 'CampoHora';

/** Data e hora `AAAA-MM-DDTHH:MM`. */
export const DateTimeField = forwardRef<HTMLInputElement, Preset>((p, ref) => (
  <TextField ref={ref} type="datetime-local" {...p} />
));
DateTimeField.displayName = 'CampoDataHora';

/* ---------- numéricos ---------- */

type PresetNumerico = Omit<TextFieldProps, 'mask' | 'value' | 'onChange'> & {
  value?: number | null;
  onChange?: (valor: number | null) => void;
};


/** Valor em reais: digita-se da direita (centavos primeiro), como no caixa. */
export const CurrencyField = forwardRef<HTMLInputElement, PresetNumerico>(function CampoMoeda(
  { value: valor, onChange: aoMudar, ...p },
  ref,
) {
  // o idioma muda o separador (1.234,50 · 1,234.50); a moeda continua o real
  const f = numberFormat(useLanguage(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (
    <TextField
      ref={ref}
      inputMode="numeric"
      prefix="R$"
      placeholder={f.format(0)}
      value={valor === null || valor === undefined ? '' : f.format(valor)}
      onChange={(t) => {
        const digitos = t.replace(/\D/g, '');
        aoMudar?.(digitos ? Number(digitos) / 100 : null);
      }}
      {...p}
    />
  );
});

/** Número inteiro (só dígitos). */
export const IntegerField = forwardRef<HTMLInputElement, PresetNumerico>(function CampoInteiro(
  { value: valor, onChange: aoMudar, ...p },
  ref,
) {
  return (
    <TextField
      ref={ref}
      inputMode="numeric"
      value={valor === null || valor === undefined ? '' : String(valor)}
      onChange={(t) => {
        const digitos = t.replace(/\D/g, '');
        aoMudar?.(digitos ? Number(digitos) : null);
      }}
      {...p}
    />
  );
});
