import type { CalendarEvent } from './Calendar';
import { key, startOfDay, addDays } from './calendarDates';

export interface RecurrenceRule {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  /** Every how many days, weeks, months or years. Default: `1`. */
  range?: number;
  /** Weekly: days of the week (`0` = Sunday … `6` = Saturday). Default: the day of `start`. */
  weekdays?: number[];
  /** Last possible day (inclusive). */
  until?: Date;
  /** Number of occurrences, counted from the start of the series (the `exceptions` also count). */
  times?: number;
  /** Days the series skips (e.g. the occurrence was deleted or moved on its own). */
  exceptions?: Date[];
}

const p2 = (n: number) => String(n).padStart(2, '0');
/** Safety cap: an endless series never goes beyond this within a period. */
const MAX_STEPS = 20000;

/**
 * Occurrences of a recurring event within the period (end exclusive), ready
 * for `Calendar`. Each one gets `id` `"<id>@yyyy-mm-dd"`, `recurrence: true` and
 * `series` with the base event's `id`; time and duration are the base event's.
 *
 * Monthly on day 31 (or yearly on February 29) skips the months (years) without that day.
 * Use it with the calendar's `onPeriodChange`: compute only the visible period.
 */
export function expandRecurrence(base: CalendarEvent, rule: RecurrenceRule, period: { start: Date; end: Date }): CalendarEvent[] {
  const range = Math.max(1, Math.floor(rule.range ?? 1));
  const d0 = startOfDay(base.start);
  const duration = base.end ? base.end.getTime() - base.start.getTime() : undefined;
  const skip = new Set((rule.exceptions ?? []).map(key));
  const until = rule.until ? startOfDay(rule.until) : null;
  const result: CalendarEvent[] = [];
  let n = 0;

  /** Records the day; `false` when the series is over. */
  const emit = (day: Date) => {
    if (rule.times != null && n >= rule.times) return false;
    if ((until && day > until) || day >= period.end) return false;
    n++;
    if (skip.has(key(day))) return true;
    const start = new Date(day.getFullYear(), day.getMonth(), day.getDate(), base.start.getHours(), base.start.getMinutes(), base.start.getSeconds());
    const end = duration != null ? new Date(start.getTime() + duration) : undefined;
    const ends = end ?? start;
    if (ends > period.start || start >= period.start) {
      result.push({
        ...base,
        id: `${base.id}@${day.getFullYear()}-${p2(day.getMonth() + 1)}-${p2(day.getDate())}`,
        start,
        end,
        recurrence: true,
        series: base.id,
      });
    }
    return true;
  };

  if (rule.frequency === 'daily') {
    for (let k = 0; k < MAX_STEPS; k++) if (!emit(addDays(d0, k * range))) break;
  } else if (rule.frequency === 'weekly') {
    const days = [...new Set(rule.weekdays?.length ? rule.weekdays : [d0.getDay()])].filter((d) => d >= 0 && d <= 6).sort((a, b) => a - b);
    const sunday = addDays(d0, -d0.getDay());
    outer: for (let s = 0; s < MAX_STEPS && days.length; s++) {
      for (const ds of days) {
        const day = addDays(sunday, s * 7 * range + ds);
        if (day < d0) continue;
        if (!emit(day)) break outer;
      }
    }
  } else {
    const months = rule.frequency === 'monthly' ? range : range * 12;
    for (let k = 0; k < MAX_STEPS; k++) {
      const target = new Date(d0.getFullYear(), d0.getMonth() + k * months, 1);
      const day = new Date(target.getFullYear(), target.getMonth(), d0.getDate());
      if (day.getMonth() !== target.getMonth()) {
        // month without that day: skip it, but stop if already past the period
        if (target >= period.end || (until && target > until)) break;
        continue;
      }
      if (!emit(day)) break;
    }
  }
  return result;
}
