import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { cx } from '../../utils/cx';
import { Button } from '../Button/Button';
import { LONG_DAY, MONTH, DAY_NAMES, TEXT, useCalendarLanguage, key, dayFromKey, monthGrid, startOfDay, sameDay, capitalize } from './calendarDates';
import './MiniCalendar.css';
import { useLanguage } from '../../i18n/context';
import { weekdayNames } from '../../i18n/languages';

const PT_LETTER = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export interface MiniCalendarProps {
  /** Chosen day (highlighted). */
  value?: Date | null;
  onSelect?: (day: Date) => void;
  /** Days with a dot (e.g. the ones with an event). */
  checked?: Date[];
  /** Highlighted range, with an exclusive `end` (e.g. the `CalendarPeriod` of the visible week in `Calendar`). */
  featured?: { start: Date; end: Date } | null;
  /** First day of the week: `0` = Sunday (default), `1` = Monday. */
  weekStart?: 0 | 1;
  /** The shown month changed (arrows or keyboard): the app can fetch its `checked`. */
  onMonthChange?: (month: Date) => void;
  /** The calendar's "today" (for tests). Default: the current date. */
  today?: Date;
  /** Name for screen readers. Default: "Escolher dia". */
  label?: string;
  className?: string;
}

/**
 * Small one-month calendar, for the side column of a schedule: picks the day
 * (arrows, Home/End, Page Up/Down and Enter also work) and shows the days with events.
 * Moves to the month of `value` on its own when it changes.
 */
export function MiniCalendar({
  value,
  onSelect,
  checked: checked = [],
  featured: accent,
  weekStart: weekStart = 0,
  onMonthChange,
  today: todayProp,
  label: labelProp,
  className,
}: MiniCalendarProps) {
  const language = useLanguage();
  useCalendarLanguage(language);
  const label = labelProp ?? TEXT.chooseDay;
  // pt-BR: D S T Q Q S S, as always; other languages: Intl's initial
  const letters = language === 'pt-BR' ? PT_LETTER : weekdayNames(language, 'narrow');
  const today = startOfDay(todayProp ?? new Date());
  const initial = startOfDay(value ?? today);
  const [month, setMonth] = useState(() => new Date(initial.getFullYear(), initial.getMonth(), 1));
  const [focus, setFocus] = useState(initial);
  const grid = useRef<HTMLDivElement>(null);
  const byKeyboard = useRef(false);

  const valueMs = value ? startOfDay(value).getTime() : null;
  useEffect(() => {
    if (valueMs == null) return;
    const v = new Date(valueMs);
    setFocus(v);
    setMonth((m) => (m.getMonth() === v.getMonth() && m.getFullYear() === v.getFullYear() ? m : new Date(v.getFullYear(), v.getMonth(), 1)));
  }, [valueMs]);

  const monthWarning = useRef(onMonthChange);
  monthWarning.current = onMonthChange;
  const firstTime = useRef(true);
  useEffect(() => {
    if (firstTime.current) {
      firstTime.current = false;
      return;
    }
    monthWarning.current?.(month);
  }, [month.getTime()]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!byKeyboard.current) return;
    byKeyboard.current = false;
    grid.current?.querySelector<HTMLElement>(`[data-day="${key(focus)}"]`)?.focus();
  }, [focus, month]);

  const days = useMemo(() => monthGrid(month, weekStart), [month, weekStart]);
  const withEvent = useMemo(() => new Set(checked.map(key)), [checked]);
  const start = accent ? startOfDay(accent.start) : null;
  const end = accent ? accent.end : null;
  // the focusable day always stays in the shown month
  const focusInMonth = focus.getMonth() === month.getMonth() && focus.getFullYear() === month.getFullYear() ? focus : new Date(month.getFullYear(), month.getMonth(), 1);

  const goMonth = (n: number) => {
    const next = new Date(month.getFullYear(), month.getMonth() + n, 1);
    setMonth(next);
    setFocus(next);
  };
  const select = (day: Date) => {
    setFocus(day);
    if (day.getMonth() !== month.getMonth()) setMonth(new Date(day.getFullYear(), day.getMonth(), 1));
    onSelect?.(day);
  };
  const keyDown = (e: KeyboardEvent, day: Date) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      select(day);
      return;
    }
    const target = dayFromKey(e.key, day, weekStart);
    if (!target) return;
    e.preventDefault();
    byKeyboard.current = true;
    setFocus(target);
    if (target.getMonth() !== month.getMonth() || target.getFullYear() !== month.getFullYear()) setMonth(new Date(target.getFullYear(), target.getMonth(), 1));
  };

  const title = capitalize(MONTH.format(month));
  const headers = Array.from({ length: 7 }, (_, i) => (i + weekStart) % 7);

  return (
    <div className={cx('kl-minical', className)} role="group" aria-label={label}>
      <div className="kl-minical-top">
        <span className="kl-minical-title" aria-live="polite">
          {title}
        </span>
        <Button icon="chevron-left" aria-label={TEXT.previous.month} tooltip={TEXT.previous.month} severity="secondary" appearance="text" size="small" onClick={() => goMonth(-1)} />
        <Button icon="chevron-right" aria-label={TEXT.next.month} tooltip={TEXT.next.month} severity="secondary" appearance="text" size="small" onClick={() => goMonth(1)} />
      </div>
      <div ref={grid} className="kl-minical-grid" role="grid" aria-label={title}>
        <div className="kl-minical-row" role="row">
          {headers.map((d) => (
            <span key={d} className="kl-minical-head" role="columnheader" aria-label={DAY_NAMES[d]}>
              {letters[d]}
            </span>
          ))}
        </div>
        {Array.from({ length: 6 }, (_, s) => (
          <div key={s} className="kl-minical-row" role="row">
            {days.slice(s * 7, s * 7 + 7).map((day) => {
              const chosen = !!value && sameDay(day, value);
              const inBand = !!start && !!end && day >= start && day < end;
              const hasEvent = withEvent.has(key(day));
              return (
                <div
                  key={key(day)}
                  data-day={key(day)}
                  role="gridcell"
                  tabIndex={sameDay(day, focusInMonth) ? 0 : -1}
                  aria-selected={chosen}
                  aria-current={sameDay(day, today) ? 'date' : undefined}
                  aria-label={`${LONG_DAY.format(day)}${hasEvent ? TEXT.withEvents : ''}`}
                  className={cx(
                    'kl-minical-day',
                    day.getMonth() !== month.getMonth() && 'is-outside',
                    sameDay(day, today) && 'is-today',
                    chosen && 'is-chosen',
                    inBand && 'is-range',
                    inBand && start && sameDay(day, start) && 'is-range-start',
                    inBand && end && day.getTime() === new Date(end.getFullYear(), end.getMonth(), end.getDate() - 1).getTime() && 'is-range-end',
                    hasEvent && 'is-checked',
                  )}
                  onClick={() => select(day)}
                  onKeyDown={(e) => keyDown(e, day)}
                >
                  <span className="kl-minical-num" aria-hidden="true">
                    {day.getDate()}
                  </span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
