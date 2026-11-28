/**
 * Report periods (month, quarter, year or custom range) with
 * `YYYY-MM-DD` dates in local time — the same as `DateField` and `toDate`.
 */
import { dateFormat, activeLanguage, interpolate, type Language } from '../i18n/languages';
import { getMessages } from '../i18n/messages';
import { toDate } from './time';

export type PeriodType = 'month' | 'quarter' | 'year' | 'custom';

export interface Period {
  type: PeriodType;
  /** First day, `AAAA-MM-DD`. */
  from: string;
  /** Last day (inclusive), `AAAA-MM-DD`. */
  until: string;
}

const p2 = (n: number) => String(n).padStart(2, '0');

/** `Date` → `YYYY-MM-DD` in local time. */
export function isoDate(d: Date): string {
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
}

/** The month, quarter or year containing `date` (default: today). */
export function periodOf(tipo: Exclude<PeriodType, 'custom'>, data: Date | string = new Date()): Period {
  const d = toDate(data);
  const ano = d.getFullYear();
  const mes = tipo === 'year' ? 0 : tipo === 'quarter' ? Math.floor(d.getMonth() / 3) * 3 : d.getMonth();
  const meses = tipo === 'year' ? 12 : tipo === 'quarter' ? 3 : 1;
  return { type: tipo, from: isoDate(new Date(ano, mes, 1)), until: isoDate(new Date(ano, mes + meses, 0)) };
}

/**
 * Moves `passos` periods forward (or backward, if negative). A
 * custom one moves by its own size: 10 days become the next 10.
 */
export function shiftPeriod(p: Period, passos: number): Period {
  if (p.type === 'custom') {
    const de = toDate(p.from);
    const ate = toDate(p.until);
    const dias = Math.round((Date.UTC(ate.getFullYear(), ate.getMonth(), ate.getDate()) - Date.UTC(de.getFullYear(), de.getMonth(), de.getDate())) / 86_400_000) + 1;
    const novoDe = new Date(de.getFullYear(), de.getMonth(), de.getDate() + dias * passos);
    const novoAte = new Date(novoDe.getFullYear(), novoDe.getMonth(), novoDe.getDate() + dias - 1);
    return { type: 'custom', from: isoDate(novoDe), until: isoDate(novoAte) };
  }
  const d = toDate(p.from);
  const meses = p.type === 'year' ? 12 : p.type === 'quarter' ? 3 : 1;
  return periodOf(p.type, new Date(d.getFullYear(), d.getMonth() + meses * passos, 1));
}

/** `date` falls within the period (the ends count). */
export function inPeriod(data: Date | string, p: Period): boolean {
  const iso = typeof data === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data) ? data : isoDate(toDate(data));
  return iso >= p.from && iso <= p.until;
}

/**
 * "novembro de 2026" · "3º trimestre de 2026" · "2026" · "5 de nov. a 14 de nov. de 2026".
 * `curto` drops the year from month and quarter when it's `now`'s year.
 * `language` (default: the app's active language, `en` outside the provider): "November 2026", "Q3 2026", "Nov 5 – Nov 14, 2026".
 */
export function periodLabel(p: Period, opcoes: { curto?: boolean; now?: Date; language?: Language } = {}): string {
  const idioma = opcoes.language ?? activeLanguage();
  const t = getMessages(idioma).periodo;
  const mes = (d: Date) => dateFormat(idioma, { month: 'long' }).format(d);
  const diaMes = (d: Date) => dateFormat(idioma, { day: 'numeric', month: 'short' }).format(d);
  const de = toDate(p.from);
  const ate = toDate(p.until);
  const ano = de.getFullYear();
  const mesmoAno = !!opcoes.curto && ano === (opcoes.now ?? new Date()).getFullYear();
  if (p.type === 'year') return String(ano);
  if (p.type === 'month') return mesmoAno ? mes(de) : interpolate(t.mesAno, { mes: mes(de), ano });
  if (p.type === 'quarter') {
    const n = Math.floor(de.getMonth() / 3) + 1;
    return interpolate(mesmoAno ? t.trimestreN : t.trimestreAno, { n, ano });
  }
  const comAno = (d: Date) => interpolate(t.diaAno, { dia: diaMes(d), ano: d.getFullYear() });
  if (p.from === p.until) return comAno(de);
  return interpolate(t.intervalo, { de: ano === ate.getFullYear() ? diaMes(de) : comAno(de), ate: comAno(ate) });
}

/** Each month of the period, as its first day (`YYYY-MM-01`): the X axis of a monthly chart. */
export function monthsInPeriod(p: Period): string[] {
  const de = toDate(p.from);
  const ate = toDate(p.until);
  const lista: string[] = [];
  for (let d = new Date(de.getFullYear(), de.getMonth(), 1); d <= ate; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) lista.push(isoDate(d));
  return lista;
}
