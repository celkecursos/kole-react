/* Date math used by Calendar and MiniCalendar (always in local time). */

import { weekdayNames, dateFormat, type Language } from '../../i18n/languages';
import type { Messages } from '../../i18n/pt-BR';
import { getMessages } from '../../i18n/messages';

// Formatters and texts of the render language: Calendar and
// MiniCalendar call `usarIdiomaCalendario` before drawing (there's one language
// per app). In pt-BR, short day names stay as always (dom, seg…).
const PT_NAMES = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const PT_SHORT = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

export let DAY_NAMES = PT_NAMES;
export let DAY_SHORT = PT_SHORT;
export let MONTH = dateFormat('pt-BR', { month: 'long', year: 'numeric' });
export let LONG_DAY = dateFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
export let TIME = dateFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });
export let WEEK_TITLE = dateFormat('pt-BR', { day: 'numeric', month: 'short' });
export let DAY_TITLE = dateFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export let TEXT: Messages['calendar'] = getMessages('pt-BR').calendar;
let current: Language = 'pt-BR';

/** Internal: switches formatters and texts to the active language. */
export function useCalendarLanguage(language: Language): void {
  TEXT = getMessages(language).calendar;
  if (language === current) return;
  current = language;
  const pt = language === 'pt-BR';
  DAY_NAMES = pt ? PT_NAMES : weekdayNames(language, 'long');
  DAY_SHORT = pt ? PT_SHORT : weekdayNames(language, 'short').map((d) => d.replace('.', ''));
  MONTH = dateFormat(language, { month: 'long', year: 'numeric' });
  LONG_DAY = dateFormat(language, { weekday: 'long', day: 'numeric', month: 'long' });
  TIME = dateFormat(language, { hour: '2-digit', minute: '2-digit' });
  WEEK_TITLE = dateFormat(language, { day: 'numeric', month: 'short' });
  DAY_TITLE = dateFormat(language, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/** Same time, `n` days later (by the calendar, not by 24 h). */
export const addDaysAtTime = (d: Date, n: number, minutos = 0) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes() + minutos, d.getSeconds());
export const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
/** Calendar days from `a` to `b`. */
export const daysBetween = (b: Date, a: Date) => Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / 86400000);
export const key = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
export const fromKey = (k: string) => {
  const [a, m, d] = k.split('-').map(Number);
  return new Date(a, m, d);
};
export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const startOfWeek = (d: Date, firstWeekday: 0 | 1) => addDays(d, -((d.getDay() - firstWeekday + 7) % 7));

/** The 6 weeks (42 days) showing `ref`'s month, starting on `startOfWeek`. */
export function monthGrid(ref: Date, firstWeekday: 0 | 1): Date[] {
  const start = startOfWeek(new Date(ref.getFullYear(), ref.getMonth(), 1), firstWeekday);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

/** Day the keys of a month grid lead to (arrows, Home/End, Page Up/Down), or `null` for another key. */
export function dayFromKey(keyName: string, day: Date, firstWeekday: 0 | 1): Date | null {
  const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
  const pos = (day.getDay() - firstWeekday + 7) % 7;
  if (keyName in steps) return addDays(day, steps[keyName]);
  if (keyName === 'Home') return addDays(day, -pos);
  if (keyName === 'End') return addDays(day, 6 - pos);
  if (keyName === 'PageUp' || keyName === 'PageDown') return new Date(day.getFullYear(), day.getMonth() + (keyName === 'PageUp' ? -1 : 1), Math.min(day.getDate(), 28));
  return null;
}
