/**
 * Relative time ("5 min ago", "yesterday", "in 3 days") and the status of
 * a deadline (overdue, due today, soon). `YYYY-MM-DD` dates apply in local
 * time (not in UTC, as `new Date('2026-11-13')` would).
 */

import { dateFormat, activeLanguage, interpolate, pluralize, type Language } from '../i18n/languages';
import { getMessages } from '../i18n/messages';

const DAY_MS = 86_400_000;

/** `Date`, full ISO or just the date (`YYYY-MM-DD`, read in local time). */
export function toDate(value: Date | string): Date {
  if (value instanceof Date) return value;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(value);
}

/** Calendar days from `from` to `until` (negative if `until` is before), ignoring the time. */
export function daysBetween(de: Date | string, until: Date | string): number {
  const a = toDate(de);
  const b = toDate(until);
  // at noon: daylight saving changes neither remove nor add a day
  const ua = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const ub = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((ub - ua) / DAY_MS);
}

/** `13/11` in the same year as `now`; `13/11/2025` in another. */
export function shortDate(value: Date | string, now: Date = new Date(), language: Language = activeLanguage()): string {
  const d = toDate(value);
  const sameYear = d.getFullYear() === now.getFullYear();
  return dateFormat(language, { day: '2-digit', month: '2-digit', ...(sameYear ? {} : { year: 'numeric' }) }).format(d);
}

/** `13/11/2026` (pt-BR) · `11/13/2026` (en) · `13/11/2026` (es). */
function numericDate(d: Date, language: Language): string {
  return dateFormat(language, { day: '2-digit', month: '2-digit', year: 'numeric' }).format(d);
}

/**
 * How much time is left or has passed: "just now", "5 min ago", "2 h ago",
 * "yesterday", "3 days ago", "2 months ago", "in 10 min", "tomorrow", "in 4 days"…
 */
export function relativeTime(value: Date | string, now: Date = new Date(), language: Language = activeLanguage()): string {
  const t = getMessages(language).time;
  const d = toDate(value);
  const seg = (now.getTime() - d.getTime()) / 1000;
  const past = seg >= 0;
  const abs = Math.abs(seg);
  const fmt = (amount: string) => interpolate(past ? t.past : t.future, { amount });
  if (abs < 60) return t.now;
  if (abs < 3600) return fmt(`${Math.floor(abs / 60)} ${t.minutes}`);
  if (abs < 86_400) return fmt(`${Math.floor(abs / 3600)} ${t.hours}`);
  const days = Math.abs(daysBetween(d, now));
  if (days <= 1) return past ? t.yesterday : t.tomorrow;
  if (days < 30) return fmt(pluralize(language, days, t.days));
  const months = Math.floor(days / 30);
  if (months < 12) return fmt(pluralize(language, months, t.months));
  const years = Math.floor(days / 365);
  return fmt(pluralize(language, years, t.years));
}

export type DueStatus = 'overdue' | 'today' | 'soon' | 'on-time';

export interface DueInfo {
  status: DueStatus;
  /** Days from today to the due date (negative = overdue). */
  days: number;
  /** Short, for the badge: "Atrasado", "Hoje", "Amanhã", "13/11". */
  label: string;
  /** Spelled out, for the tooltip and screen readers: "Venceu há 2 dias (11/11/2026)". */
  description: string;
}

/**
 * Status of a due date relative to today. `soonDays` = how many days
 * before it becomes "soon" (default: 2).
 */
export function dueStatus(due: Date | string, now: Date = new Date(), soonDays = 2, language: Language = activeLanguage()): DueInfo {
  const t = getMessages(language).time;
  const d = toDate(due);
  const days = daysBetween(now, d);
  const data = numericDate(d, language);
  if (days < 0) {
    const when = days === -1 ? t.yesterday : interpolate(t.past, { amount: pluralize(language, -days, t.days) });
    return { status: 'overdue', days, label: t.overdue, description: interpolate(t.wasDue, { when, date: data }) };
  }
  if (days === 0) return { status: 'today', days, label: t.today, description: interpolate(t.dueToday, { date: data }) };
  const status: DueStatus = days <= soonDays ? 'soon' : 'on-time';
  const label = days === 1 ? t.tomorrowLabel : shortDate(d, now, language);
  const whenText = days === 1 ? t.tomorrow : interpolate(t.future, { amount: pluralize(language, days, t.days) });
  return { status, days, label, description: interpolate(t.due, { when: whenText, date: data }) };
}
