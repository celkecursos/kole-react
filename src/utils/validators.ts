/**
 * Validators for Brazilian data: `is*` predicates + the `validate()` dispatcher.
 * Pure logic, no React. Each type's mask lives in `fieldTypes.ts`.
 * The rules are the Brazilian ones in any language; only the message is translated.
 */
import { activeLanguage, type Language } from '../i18n/languages';
import { getMessages } from '../i18n/messages';

export const FIELD_TYPE_LIST = [
  'cpf',
  'cnpj',
  'cpfCnpj',
  'email',
  'cep',
  'phone',
  'licensePlate',
  'renavam',
  'chassis',
  'cnh',
  'imei',
  'time',
  'date',
  'dateTime',
] as const;

export type FieldType = (typeof FIELD_TYPE_LIST)[number];

const digits = (v: string) => (v ?? '').replace(/\D/g, '');
const repeated = (d: string) => /^(\d)\1*$/.test(d);

/** Mod-11 check digit (CPF/CNPJ): weights applied from left to right. */
function dvMod11(base: string, weights: number[]): number {
  const sum = [...base].reduce((s, c, i) => s + Number(c) * weights[i], 0);
  const rest = sum % 11;
  return rest < 2 ? 0 : 11 - rest;
}

/** CPF with both check digits; rejects repeated sequences. */
export function isCpf(v: string): boolean {
  const d = digits(v);
  if (d.length !== 11 || repeated(d)) return false;
  const dv1 = dvMod11(d.slice(0, 9), [10, 9, 8, 7, 6, 5, 4, 3, 2]);
  const dv2 = dvMod11(d.slice(0, 10), [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]);
  return dv1 === Number(d[9]) && dv2 === Number(d[10]);
}

/** CNPJ with both check digits; rejects repeated sequences. */
export function isCnpj(v: string): boolean {
  const d = digits(v);
  if (d.length !== 14 || repeated(d)) return false;
  const dv1 = dvMod11(d.slice(0, 12), [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const dv2 = dvMod11(d.slice(0, 13), [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return dv1 === Number(d[12]) && dv2 === Number(d[13]);
}

/** More than 11 digits = CNPJ; otherwise, CPF. */
export function isCpfCnpj(v: string): boolean {
  return digits(v).length > 11 ? isCnpj(v) : isCpf(v);
}

export function isEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((v ?? '').trim());
}

export function isCep(v: string): boolean {
  return digits(v).length === 8;
}

/** Landline (10 digits) or mobile (11), always with the area code. */
export function isPhone(v: string): boolean {
  const n = digits(v).length;
  return n === 10 || n === 11;
}

/** Old plate `AAA0000` or Mercosul `AAA0A00` (accepts a hyphen). */
export function isLicensePlate(v: string): boolean {
  const p = (v ?? '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  return /^[A-Z]{3}\d[A-Z0-9]\d{2}$/.test(p);
}

/** RENAVAM: for now only the length (9 to 11 digits); the check digit comes later. */
export function isRenavam(v: string): boolean {
  const n = digits(v).length;
  return n >= 9 && n <= 11 && n === (v ?? '').replace(/\s/g, '').length;
}

/** Chassis (VIN): 17 alphanumeric characters, without I, O and Q. */
export function isChassis(v: string): boolean {
  return /^[A-HJ-NPR-Z0-9]{17}$/.test((v ?? '').trim().toUpperCase());
}

/** CNH: 9 digits + 2 check digits (DENATRAN algorithm). */
export function isCnh(v: string): boolean {
  const d = digits(v);
  if (d.length !== 11 || repeated(d)) return false;
  let sum = 0;
  for (let i = 0, weight = 9; i < 9; i++, weight--) sum += Number(d[i]) * weight;
  let dv1 = sum % 11;
  let shift = 0;
  if (dv1 >= 10) {
    dv1 = 0;
    shift = 2;
  }
  sum = 0;
  for (let i = 0, weight = 1; i < 9; i++, weight++) sum += Number(d[i]) * weight;
  const rest = sum % 11;
  let dv2 = rest >= 10 ? 0 : rest - shift;
  if (dv2 < 0) dv2 += 11;
  if (dv2 >= 10) dv2 = 0;
  return dv1 === Number(d[9]) && dv2 === Number(d[10]);
}

/** IMEI: 15 digits validated by Luhn; rejects repeated sequences. */
export function isImei(v: string): boolean {
  const d = digits(v);
  if (d.length !== 15 || repeated(d)) return false;
  let sum = 0;
  for (let i = 0; i < 15; i++) {
    let n = Number(d[i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  return sum % 10 === 0;
}

/** `HH:mm` between 00:00 and 23:59. */
export function isTime(v: string): boolean {
  const m = /^(\d{2}):(\d{2})$/.exec((v ?? '').trim());
  return !!m && Number(m[1]) <= 23 && Number(m[2]) <= 59;
}

/** `dd/mm/yyyy` that exists in the calendar (31/02 is rejected). */
export function isDate(v: string): boolean {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec((v ?? '').trim());
  if (!m) return false;
  const [d, month, a] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(a, month - 1, d);
  return dt.getFullYear() === a && dt.getMonth() === month - 1 && dt.getDate() === d;
}

/** `dd/mm/aaaa HH:mm`. */
export function isDateTime(v: string): boolean {
  const [data, time, ...rest] = (v ?? '').trim().split(/\s+/);
  return !rest.length && isDate(data ?? '') && isTime(time ?? '');
}

/**
 * Phone, optionally restricted to a format. Empty is valid
 * (being required is the field's concern, not the validator's).
 */
export function validatePhone(v: string, type?: 'fixed' | 'mobile', language: Language = activeLanguage()): string {
  const n = digits(v).length;
  if (!n) return '';
  const t = getMessages(language).validation;
  if (type === 'fixed') return n === 10 ? '' : t.landlinePhone;
  if (type === 'mobile') return n === 11 ? '' : t.mobilePhone;
  return n === 10 || n === 11 ? '' : t.incompletePhone;
}

/**
 * Validation message for the type, or `''` when empty or valid.
 * Tells "incomplete" (still typing) apart from "invalid" (wrong).
 */
export function validate(type: FieldType, value: string, language: Language = activeLanguage()): string {
  const v = (value ?? '').trim();
  if (!v) return '';
  const n = digits(v).length;
  const t = getMessages(language).validation;
  switch (type) {
    case 'cpf':
      return n < 11 ? t.incompleteCpf : isCpf(v) ? '' : t.invalidCpf;
    case 'cnpj':
      return n < 14 ? t.incompleteCnpj : isCnpj(v) ? '' : t.invalidCnpj;
    case 'cpfCnpj':
      if (n < 11) return t.incompleteCpfCnpj;
      if (n === 11) return isCpf(v) ? '' : t.invalidCpf;
      if (n < 14) return t.incompleteCnpj;
      return isCnpj(v) ? '' : t.invalidCnpj;
    case 'email':
      return isEmail(v) ? '' : t.invalidEmail;
    case 'cep':
      return isCep(v) ? '' : t.incompleteCep;
    case 'phone':
      return validatePhone(v, undefined, language);
    case 'licensePlate':
      return isLicensePlate(v) ? '' : t.invalidLicensePlate;
    case 'renavam':
      return isRenavam(v) ? '' : t.renavam;
    case 'chassis':
      return v.replace(/\s/g, '').length < 17 ? t.incompleteChassis : isChassis(v) ? '' : t.invalidChassis;
    case 'cnh':
      return n < 11 ? t.incompleteCnh : isCnh(v) ? '' : t.invalidCnh;
    case 'imei':
      return n < 15 ? t.incompleteImei : isImei(v) ? '' : t.invalidImei;
    case 'time':
      return isTime(v) ? '' : t.invalidTime;
    case 'date':
      return isDate(v) ? '' : t.invalidDate;
    case 'dateTime':
      return isDateTime(v) ? '' : t.invalidDateTime;
  }
}
