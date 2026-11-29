import { MASKS, type Mask } from './mask';
import type { Language } from '../i18n/languages';
import { validate, type FieldType } from './validators';

/** Descriptor of a field type: mask, placeholder, validation and uppercase. */
export interface FieldTypeMeta {
  mask?: Mask;
  placeholder?: string;
  /** Error message (empty if valid), in `language` (default: the app's active language, `en` outside the provider). */
  validate: (value: string, language?: Language) => string;
  /** `true` = always uppercase (license plate) · `false` = never (email). */
  uppercase?: boolean;
}

/** Single source of each field type's mask/placeholder/validation. */
export const FIELD_TYPES: Record<FieldType, FieldTypeMeta> = {
  cpf: { mask: MASKS.cpf, placeholder: '000.000.000-00', validate: (v, i) => validate('cpf', v, i) },
  cnpj: { mask: MASKS.cnpj, placeholder: '00.000.000/0000-00', validate: (v, i) => validate('cnpj', v, i) },
  cpfCnpj: { mask: [MASKS.cpf, MASKS.cnpj], placeholder: 'CPF ou CNPJ', validate: (v, i) => validate('cpfCnpj', v, i) },
  email: { placeholder: 'nome@exemplo.com', validate: (v, i) => validate('email', v, i), uppercase: false },
  cep: { mask: MASKS.cep, placeholder: '00000-000', validate: (v, i) => validate('cep', v, i) },
  phone: { mask: [...MASKS.phone], placeholder: '(00) 00000-0000', validate: (v, i) => validate('phone', v, i) },
  licensePlate: { mask: MASKS.licensePlate, placeholder: 'ABC0A00', validate: (v, i) => validate('licensePlate', v, i), uppercase: true },
  renavam: { mask: '00000000000', placeholder: '00000000000', validate: (v, i) => validate('renavam', v, i) },
  chassis: { mask: 'SSSSSSSSSSSSSSSSS', placeholder: 'Código de 17 caracteres', validate: (v, i) => validate('chassis', v, i), uppercase: true },
  cnh: { mask: '00000000000', placeholder: '00000000000', validate: (v, i) => validate('cnh', v, i) },
  imei: { mask: '000000000000000', placeholder: '000000000000000', validate: (v, i) => validate('imei', v, i) },
  time: { mask: '00:00', placeholder: 'HH:mm', validate: (v, i) => validate('time', v, i) },
  date: { mask: '00/00/0000', placeholder: 'dd/mm/aaaa', validate: (v, i) => validate('date', v, i) },
  dateTime: { mask: '00/00/0000 00:00', placeholder: 'dd/mm/aaaa HH:mm', validate: (v, i) => validate('dateTime', v, i) },
};
