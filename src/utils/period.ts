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
export function periodOf(type: Exclude<PeriodType, 'custom'>, data: Date | string = new Date()): Period {
  const d = toDate(data);
  const year = d.getFullYear();
  const month = type === 'year' ? 0 : type === 'quarter' ? Math.floor(d.getMonth() / 3) * 3 : d.getMonth();
  const months = type === 'year' ? 12 : type === 'quarter' ? 3 : 1;
  return { type, from: isoDate(new Date(year, month, 1)), until: isoDate(new Date(year, month + months, 0)) };
}

/**
 * Moves `passos` periods forward (or backward, if negative). A
 * custom one moves by its own size: 10 days become the next 10.
 */
export function shiftPeriod(p: Period, steps: number): Period {
  if (p.type === 'custom') {
    const de = toDate(p.from);
    const until = toDate(p.until);
    const days = Math.round((Date.UTC(until.getFullYear(), until.getMonth(), until.getDate()) - Date.UTC(de.getFullYear(), de.getMonth(), de.getDate())) / 86_400_000) + 1;
    const newFrom = new Date(de.getFullYear(), de.getMonth(), de.getDate() + days * steps);
    const newUntil = new Date(newFrom.getFullYear(), newFrom.getMonth(), newFrom.getDate() + days - 1);
    return { type: 'custom', from: isoDate(newFrom), until: isoDate(newUntil) };
  }
  const d = toDate(p.from);
  const months = p.type === 'year' ? 12 : p.type === 'quarter' ? 3 : 1;
  return periodOf(p.type, new Date(d.getFullYear(), d.getMonth() + months * steps, 1));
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
export function periodLabel(p: Period, options: { short?: boolean; now?: Date; language?: Language } = {}): string {
  const language = options.language ?? activeLanguage();
  const t = getMessages(language).period;
  const month = (d: Date) => dateFormat(language, { month: 'long' }).format(d);
  const dayMonth = (d: Date) => dateFormat(language, { day: 'numeric', month: 'short' }).format(d);
  const de = toDate(p.from);
  const until = toDate(p.until);
  const year = de.getFullYear();
  const sameYear = !!options.short && year === (options.now ?? new Date()).getFullYear();
  if (p.type === 'year') return String(year);
  if (p.type === 'month') return sameYear ? month(de) : interpolate(t.monthYear, { month: month(de), year });
  if (p.type === 'quarter') {
    const n = Math.floor(de.getMonth() / 3) + 1;
    return interpolate(sameYear ? t.quarterN : t.quarterYear, { n, year });
  }
  const withYear = (d: Date) => interpolate(t.dayYear, { day: dayMonth(d), year: d.getFullYear() });
  if (p.from === p.until) return withYear(de);
  return interpolate(t.range, { from: year === until.getFullYear() ? dayMonth(de) : withYear(de), until: withYear(until) });
}

/** Each month of the period, as its first day (`YYYY-MM-01`): the X axis of a monthly chart. */
export function monthsInPeriod(p: Period): string[] {
  const de = toDate(p.from);
  const until = toDate(p.until);
  const list: string[] = [];
  for (let d = new Date(de.getFullYear(), de.getMonth(), 1); d <= until; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) list.push(isoDate(d));
  return list;
}
