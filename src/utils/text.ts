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
export function joinList(itens: readonly string[], idioma: Language = activeLanguage()): string {
  const l = itens.map((i) => i.trim()).filter(Boolean);
  if (l.length <= 1) return l[0] ?? '';
  if (idioma !== 'pt-BR') return listFormat(idioma).format(l);
  return `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}`;
}

const UNIDADES = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove'];
const DEZ_A_DEZENOVE = ['dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
const DEZENAS = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
const CENTENAS = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
const ESCALAS: [string, string][] = [
  ['', ''],
  ['mil', 'mil'],
  ['milhão', 'milhões'],
  ['bilhão', 'bilhões'],
  ['trilhão', 'trilhões'],
];

/** 1 a 999 por extenso. */
function grupoPorExtenso(n: number): string {
  if (n === 100) return 'cem';
  const c = Math.floor(n / 100);
  const resto = n % 100;
  const partes: string[] = [];
  if (c) partes.push(CENTENAS[c]);
  if (resto >= 10 && resto < 20) partes.push(DEZ_A_DEZENOVE[resto - 10]);
  else {
    const d = Math.floor(resto / 10);
    const u = resto % 10;
    if (d) partes.push(DEZENAS[d]);
    if (u) partes.push(UNIDADES[u]);
  }
  return partes.join(' e ');
}

/** Inteiro por extenso (trunca decimais): `1500` → `mil e quinhentos`. */
export function numberToWords(num: number): string {
  let n = Math.trunc(num);
  if (n === 0) return 'zero';
  if (n < 0) return `menos ${numberToWords(-n)}`;

  const grupos: number[] = [];
  while (n > 0) {
    grupos.push(n % 1000);
    n = Math.floor(n / 1000);
  }
  // the "e" goes before the last group when it's < 100 or a round hundred
  const ultimo = grupos.findIndex((g) => g > 0);
  const partes: string[] = [];
  for (let i = grupos.length - 1; i >= 0; i--) {
    const g = grupos[i];
    if (!g) continue;
    let texto = grupoPorExtenso(g);
    // "mil", not "um mil"; "um milhão" / "dois milhões"
    if (i === 1) texto = g === 1 ? 'mil' : `${texto} mil`;
    else if (i > 1) texto = `${texto} ${g === 1 ? ESCALAS[i][0] : ESCALAS[i][1]}`;
    const comE = partes.length > 0 && i === ultimo && (g < 100 || g % 100 === 0);
    partes.push(comE ? `e ${texto}` : texto);
  }
  return partes.join(' ');
}

/** Amount in reais in words: `1500.5` → `mil e quinhentos reais e cinquenta centavos`. */
export function currencyToWords(valor: number): string {
  const total = Math.round(Math.abs(valor) * 100);
  const inteiro = Math.floor(total / 100);
  const centavos = total % 100;
  if (!inteiro && !centavos) return 'zero reais';

  const partes: string[] = [];
  if (inteiro) {
    // "dois milhões de reais", but "quinhentos mil reais"
    const de = inteiro >= 1_000_000 && inteiro % 1_000_000 === 0 ? ' de' : '';
    partes.push(`${numberToWords(inteiro)}${de} ${inteiro === 1 ? 'real' : 'reais'}`);
  }
  if (centavos) partes.push(`${numberToWords(centavos)} ${centavos === 1 ? 'centavo' : 'centavos'}`);
  const texto = partes.join(' e ');
  return valor < 0 ? `menos ${texto}` : texto;
}

/** Reads a dotted path (`a.b.c`); `undefined` if any segment is missing. */
export function readField(obj: unknown, caminho: string): unknown {
  if (!caminho) return obj;
  return caminho
    .split('.')
    .reduce<unknown>((o, k) => (o !== null && typeof o === 'object' ? (o as Record<string, unknown>)[k] : undefined), obj);
}

/** `1243` → `1,243` · compact: `12400` → `12.4K` (keep the full value in `title`). Default `language`: the app's active language, `en` outside the provider. */
export function formatNumber(valor: number, opcoes?: { compact?: boolean; language?: Language }): string {
  return numberFormat(opcoes?.language ?? activeLanguage(), opcoes?.compact ? { notation: 'compact', maximumFractionDigits: 1 } : undefined).format(valor);
}

/** 5–11h Good morning · 12–17h Good afternoon · otherwise Good evening (in `language`, default: the app's active language, `en` outside the provider). */
export function greetingByHour(agora: Date = new Date(), idioma: Language = activeLanguage()): string {
  const t = getMessages(idioma).tempo;
  const h = agora.getHours();
  if (h >= 5 && h < 12) return t.bomDia;
  if (h >= 12 && h < 18) return t.boaTarde;
  return t.boaNoite;
}

/** First letter of the first two words: `Gabrielly Ribeiro da Silva` → `GR`. */
export function initials(nome: string): string {
  return (nome ?? '')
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
export function properName(valor: string): string {
  return (valor ?? '')
    .trim()
    .toLocaleLowerCase('pt-BR')
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0].toLocaleUpperCase('pt-BR') + p.slice(1))
    .join(' ');
}

/** First + last name: `GABRIELLY RIBEIRO DA SILVA` → `Gabrielly Silva`. */
export function shortName(valor: string): string {
  const p = properName(valor).split(' ');
  return p.length > 1 ? `${p[0]} ${p[p.length - 1]}` : p[0] ?? '';
}
