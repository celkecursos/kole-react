/**
 * Text and numbers: lists and amounts in words (documents), path
 * reading, formatting, greeting, initials, normalization for search.
 * Numbers and amounts in words follow Portuguese rules (Brazilian
 * documents) and don't change with the language.
 */
import { listFormat, numberFormat, activeLanguage, type Language } from '../i18n/languages';
import { getMessages } from '../i18n/messages';

/**
 * `['A']` → `A` · `['A','B']` → `A e B` · `['A','B','C']` → `A, B e C`.
 * In another `language`, its conjunction (`A, B and C`).
 */
export function joinList(items: readonly string[], language: Language = activeLanguage()): string {
  const l = items.map((i) => i.trim()).filter(Boolean);
  if (l.length <= 1) return l[0] ?? '';
  if (language !== 'pt-BR') return listFormat(language).format(l);
  return `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}`;
}

const UNITS = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove'];
const TEN_TO_NINETEEN = ['dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
const TENS = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
const HUNDREDS = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
const SCALES: [string, string][] = [
  ['', ''],
  ['mil', 'mil'],
  ['milhão', 'milhões'],
  ['bilhão', 'bilhões'],
  ['trilhão', 'trilhões'],
];

/** 1 a 999 por extenso. */
function groupInWords(n: number): string {
  if (n === 100) return 'cem';
  const c = Math.floor(n / 100);
  const rest = n % 100;
  const parts: string[] = [];
  if (c) parts.push(HUNDREDS[c]);
  if (rest >= 10 && rest < 20) parts.push(TEN_TO_NINETEEN[rest - 10]);
  else {
    const d = Math.floor(rest / 10);
    const u = rest % 10;
    if (d) parts.push(TENS[d]);
    if (u) parts.push(UNITS[u]);
  }
  return parts.join(' e ');
}

/** Inteiro por extenso (trunca decimais): `1500` → `mil e quinhentos`. */
export function numberToWords(num: number): string {
  let n = Math.trunc(num);
  if (n === 0) return 'zero';
  if (n < 0) return `menos ${numberToWords(-n)}`;

  const groups: number[] = [];
  while (n > 0) {
    groups.push(n % 1000);
    n = Math.floor(n / 1000);
  }
  // the "e" goes before the last group when it's < 100 or a round hundred
  const last = groups.findIndex((g) => g > 0);
  const parts: string[] = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    const g = groups[i];
    if (!g) continue;
    let text = groupInWords(g);
    // "mil", not "um mil"; "um milhão" / "dois milhões"
    if (i === 1) text = g === 1 ? 'mil' : `${text} mil`;
    else if (i > 1) text = `${text} ${g === 1 ? SCALES[i][0] : SCALES[i][1]}`;
    const withAnd = parts.length > 0 && i === last && (g < 100 || g % 100 === 0);
    parts.push(withAnd ? `e ${text}` : text);
  }
  return parts.join(' ');
}

/** Amount in reais in words: `1500.5` → `mil e quinhentos reais e cinquenta centavos`. */
export function currencyToWords(value: number): string {
  const total = Math.round(Math.abs(value) * 100);
  const whole = Math.floor(total / 100);
  const cents = total % 100;
  if (!whole && !cents) return 'zero reais';

  const parts: string[] = [];
  if (whole) {
    // "dois milhões de reais", but "quinhentos mil reais"
    const de = whole >= 1_000_000 && whole % 1_000_000 === 0 ? ' de' : '';
    parts.push(`${numberToWords(whole)}${de} ${whole === 1 ? 'real' : 'reais'}`);
  }
  if (cents) parts.push(`${numberToWords(cents)} ${cents === 1 ? 'centavo' : 'centavos'}`);
  const text = parts.join(' e ');
  return value < 0 ? `menos ${text}` : text;
}

/** Reads a dotted path (`a.b.c`); `undefined` if any segment is missing. */
export function readField(obj: unknown, path: string): unknown {
  if (!path) return obj;
  return path
    .split('.')
    .reduce<unknown>((o, k) => (o !== null && typeof o === 'object' ? (o as Record<string, unknown>)[k] : undefined), obj);
}

/** `1243` → `1,243` · compact: `12400` → `12.4K` (keep the full value in `title`). Default `language`: the app's active language, `en` outside the provider. */
export function formatNumber(value: number, options?: { compact?: boolean; language?: Language }): string {
  return numberFormat(options?.language ?? activeLanguage(), options?.compact ? { notation: 'compact', maximumFractionDigits: 1 } : undefined).format(value);
}

/** 5–11h Good morning · 12–17h Good afternoon · otherwise Good evening (in `language`, default: the app's active language, `en` outside the provider). */
export function greetingByHour(now: Date = new Date(), language: Language = activeLanguage()): string {
  const t = getMessages(language).time;
  const h = now.getHours();
  if (h >= 5 && h < 12) return t.goodMorning;
  if (h >= 12 && h < 18) return t.goodAfternoon;
  return t.goodEvening;
}

/** First letter of the first two words: `Gabrielly Ribeiro da Silva` → `GR`. */
export function initials(name: string): string {
  return (name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
}

/** Without accents and lowercase — the comparison behind every search/filter. */
export function normalize(s: string): string {
  return (s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

/**
 * Where `term` appears in `text`, ignoring accents and case (as `normalize`), in the ORIGINAL
 * text's positions: `('Educação infantil', 'educacao')` → `[0, 8]`. `null` when absent or empty.
 */
export function matchRange(text: string, term: string): [number, number] | null {
  const q = normalize((term ?? '').trim());
  if (!q || !text) return null;
  let flat = '';
  const origin: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const n = normalize(text[i]);
    for (let k = 0; k < n.length; k++) origin.push(i);
    flat += n;
  }
  const at = flat.indexOf(q);
  if (at < 0) return null;
  let end = origin[at + q.length - 1] + 1;
  // combining marks right after the match belong to it
  while (end < text.length && normalize(text[end]) === '') end++;
  return [origin[at], end];
}

/** Formats CPF (up to 11 digits) or CNPJ (12 to 14) while typing. */
export function formatCpfCnpj(v: string): string {
  const d = (v ?? '').replace(/\D/g, '').slice(0, 14);
  if (d.length <= 11) {
    return d
      .replace(/^(\d{3})(\d)/, '$1.$2')
      .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
  }
  return d
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/\/(\d{4})(\d{1,2})$/, '/$1-$2');
}

/** Name in title case (pt-BR): `GABRIELLY RIBEIRO` → `Gabrielly Ribeiro`. */
export function properName(value: string): string {
  return (value ?? '')
    .trim()
    .toLocaleLowerCase('pt-BR')
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0].toLocaleUpperCase('pt-BR') + p.slice(1))
    .join(' ');
}

/** First + last name: `GABRIELLY RIBEIRO DA SILVA` → `Gabrielly Silva`. */
export function shortName(value: string): string {
  const p = properName(value).split(' ');
  return p.length > 1 ? `${p[0]} ${p[p.length - 1]}` : p[0] ?? '';
}
