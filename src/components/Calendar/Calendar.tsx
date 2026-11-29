import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent as PointerEventReact, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import { Tabs, Tab } from '../Tabs/Tabs';
import { Button } from '../Button/Button';
import { Dialog } from '../Dialog/Dialog';
import { Skeleton } from '../Skeleton/Skeleton';
import { EmptyState } from '../EmptyState/EmptyState';
import {
  DAY_SHORT,
  LONG_DAY,
  DAY_TITLE,
  TIME,
  MONTH,
  DAY_NAMES,
  WEEK_TITLE,
  TEXT,
  useCalendarLanguage,
  key,
  fromKey,
  dayFromKey,
  daysBetween,
  monthGrid,
  startOfWeek,
  startOfDay,
  sameDay,
  capitalize,
  addDays,
  addDaysAtTime,
} from './calendarDates';
import './Calendar.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { interpolate, pluralize } from '../../i18n/languages';

/** `primary`, `success`, `warning`, `danger`, `info`, `featured` or a chart series (`chart-1` to `chart-6`). */
export type EventColor = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'accent' | 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5' | 'chart-6';

export interface CalendarEvent {
  id: string | number;
  title: string;
  start: Date;
  /** Without `end`, the event takes only the start time (or day). */
  end?: Date;
  /** Event with no time (shows first on the day, without a time). */
  allDay?: boolean;
  /** Default: `primary`. */
  color?: EventColor;
  /** Small text in the list view (e.g. "Entrega", "Reunião"). */
  category?: string;
  /** Shows the repeat icon (`expandRecurrence` already sets it). */
  recurrence?: boolean;
  /** Id of a series' base event (`expandRecurrence` fills it in): the app knows which series to change. */
  series?: string | number;
  /** With `onEventChange`, this event can't be dragged or stretched. */
  fixed?: boolean;
}

/** Provisional event, drawn dashed (e.g. the one from the open new-event form). */
export interface CalendarDraft {
  start: Date;
  end?: Date;
  /** Default: "(sem título)". */
  title?: string;
  color?: EventColor;
  allDay?: boolean;
}

/** Range picked in the time grid (end exclusive). */
export interface TimeRange {
  start: Date;
  end: Date;
}

/** New time of a dragged or resized event. */
export interface EventChange {
  start: Date;
  end?: Date;
  /** `move`: changed day or time, with the same duration; `resize`: only the end changed. */
  type: 'move' | 'resize';
}

export type CalendarView = 'month' | 'week' | 'day' | 'list';

export interface CalendarPeriod {
  start: Date;
  /** Exclusive: the first day after the period. */
  end: Date;
  view: CalendarView;
}

export interface CalendarProps {
  events: CalendarEvent[];
  /** Month shown at the start. Default: today. */
  defaultDate?: Date;
  /** Default: `month`. */
  defaultView?: CalendarView;
  /** Views offered on the bar. Default: month, week, day and list. */
  views?: CalendarView[];
  /** First day of the week: `0` = Sunday (default), `1` = Monday. */
  weekStart?: 0 | 1;
  /** Events per day in the month view before "+N more". Default: `3`. */
  maxPerDay?: number;
  /** The visible period changed: the app fetches its events. Also called on mount. */
  onPeriodChange?: (period: CalendarPeriod) => void;
  onDayClick?: (day: Date) => void;
  onEventClick?: (event: CalendarEvent) => void;
  loading?: boolean;
  /** List view with no events in the month. */
  emptyText?: string;
  /** Calendar name for screen readers. */
  label?: string;
  /** The calendar's "today" (for tests). Default: the current date. */
  today?: Date;
  /** Week and day: first and last hour of the time range. Default: 7 and 21. */
  startTime?: number;
  endTime?: number;
  /** Week and day: click on an empty slot, rounded to the half hour (e.g. create an event there). */
  onTimeClick?: (dateTime: Date) => void;
  /** Time of the "now" line (for tests). Default: the current time, updated every minute. */
  now?: Date;
  /**
   * Turns on dragging: the event moves to another day (month) or time (week and day, in 15-minute steps), and
   * the block's bottom edge stretches the duration. On touch, hold the event before dragging. On the
   * keyboard: Alt+arrows move and Alt+Shift+↑↓ stretch. The app saves the change and returns the new event in
   * `events`; until then the calendar shows the event where it was.
   */
  onEventChange?: (event: CalendarEvent, change: EventChange) => void;
  /**
   * Week and day: dragging over empty slots picks a range (in 15-minute steps), and a click picks the half
   * hour. On the keyboard, Shift+↑↓ on the cursor widen the range and Enter confirms. With it, click and
   * Enter on the time range call this, not `onTimeClick`.
   */
  onTimeSelect?: (range: TimeRange) => void;
  /** Provisional, dashed event, in any view (e.g. while the new event form is open). */
  draft?: CalendarDraft | null;
  /** Day shown. Changing the prop takes the calendar to it (e.g. the day picked in a `MiniCalendar`). */
  date?: Date;
  className?: string;
}

/** Events of each day (a multi-day event shows in all of them), all-day first, then by time. */
function byDay(events: CalendarEvent[]): Map<string, CalendarEvent[]> {
  const map = new Map<string, CalendarEvent[]>();
  for (const e of events) {
    const last = startOfDay(e.end && e.end > e.start ? e.end : e.start);
    // an end at exactly midnight doesn't count the next day
    const realEnd = e.end && e.end.getHours() === 0 && e.end.getMinutes() === 0 && !sameDay(e.end, e.start) ? addDays(last, -1) : last;
    for (let d = startOfDay(e.start); d <= realEnd; d = addDays(d, 1)) {
      const k = key(d);
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(e);
    }
  }
  for (const list of map.values()) list.sort((a, b) => Number(!!b.allDay) - Number(!!a.allDay) || a.start.getTime() - b.start.getTime());
  return map;
}

function timeText(e: CalendarEvent) {
  if (e.allDay) return TEXT.allDay;
  return e.end ? `${TIME.format(e.start)}–${TIME.format(e.end)}` : TIME.format(e.start);
}

const DAY_MINUTES = 24 * 60;

const MIN_STEP = 15;
const roundTo = (min: number) => Math.round(min / MIN_STEP) * MIN_STEP;

/** Drag in progress: the event and where it would land if dropped now. */
interface Drag {
  ev: CalendarEvent;
  new: EventChange;
}
type DragMode = 'day' | 'time' | 'resize';
/** Starts dragging an event (`day` is the cell or column where it was grabbed). */
type StartDrag = (e: PointerEventReact<HTMLElement>, ev: CalendarEvent, mode: DragMode, day: Date) => void;

const MONTH_SHORTCUTS = 'Alt+ArrowLeft Alt+ArrowRight Alt+ArrowUp Alt+ArrowDown';
const TIME_SHORTCUTS = 'Alt+ArrowLeft Alt+ArrowRight Alt+ArrowUp Alt+ArrowDown Alt+Shift+ArrowUp Alt+Shift+ArrowDown';

/** Elements under the pointer (including the one being dragged and those below it). */
function underPointer<T>(x: number, y: number, read: (el: HTMLElement) => T | undefined): T | undefined {
  for (const el of document.elementsFromPoint(x, y)) {
    const v = el instanceof HTMLElement ? read(el) : undefined;
    if (v !== undefined) return v;
  }
  return undefined;
}

interface PositionedEvent {
  ev: CalendarEvent;
  /** Minutes since the day's midnight, already clipped to the day. */
  start: number;
  end: number;
  col: number;
  cols: number;
}

/**
 * Timed events of one day, ready for the time grid: overlapping ones sit
 * side by side, each group splitting the width into columns.
 */
function position(list: CalendarEvent[], day: Date): PositionedEvent[] {
  const base = startOfDay(day).getTime();
  const items = list
    .filter((e) => !e.allDay)
    .map((ev) => {
      const start = Math.max(0, (ev.start.getTime() - base) / 60000);
      const rawEnd = ev.end && ev.end > ev.start ? (ev.end.getTime() - base) / 60000 : start + 60;
      return { ev, start, end: Math.min(DAY_MINUTES, Math.max(rawEnd, start + 20)), col: 0, cols: 1 };
    })
    .sort((a, b) => a.start - b.start || b.end - a.end);
  let group: PositionedEvent[] = [];
  let columns: number[] = [];
  let groupEnd = -1;
  const closeGroup = () => group.forEach((g) => (g.cols = columns.length));
  for (const it of items) {
    if (it.start >= groupEnd) {
      closeGroup();
      group = [];
      columns = [];
    }
    const custom = columns.findIndex((f) => f <= it.start);
    it.col = custom >= 0 ? custom : columns.length;
    columns[it.col] = it.end;
    group.push(it);
    groupEnd = Math.max(groupEnd, it.end);
  }
  closeGroup();
  return items;
}

/** Event calendar with month, week, day and list views. Events come from the app; the component only shows them and reports clicks. */
export function Calendar({
  events,
  defaultDate: initialDate,
  defaultView: initialView = 'month',
  views: views = ['month', 'week', 'day', 'list'],
  weekStart: weekStart = 0,
  maxPerDay: maxByDay = 3,
  onPeriodChange,
  onDayClick,
  onEventClick,
  loading,
  emptyText: emptyTextProp,
  label: labelProp,
  today: todayProp,
  startTime: startTime = 7,
  endTime: endTime = 21,
  onTimeClick,
  now: nowProp,
  onEventChange,
  onTimeSelect,
  draft,
  date: data,
  className,
}: CalendarProps) {
  const t = useMessages();
  const language = useLanguage();
  useCalendarLanguage(language);
  const emptyText = emptyTextProp ?? TEXT.emptyMonth;
  const label = labelProp ?? TEXT.label;
  const [clockNow, setClockNow] = useState(() => new Date());
  useEffect(() => {
    if (nowProp) return;
    const t = window.setInterval(() => setClockNow(new Date()), 60000);
    return () => window.clearInterval(t);
  }, [nowProp]);
  const now = nowProp ?? clockNow;
  const today = startOfDay(todayProp ?? new Date());
  const [ref, setRef] = useState(() => startOfDay(initialDate ?? today));
  const [view, setView] = useState<CalendarView>(initialView);
  const [focus, setFocus] = useState(() => startOfDay(initialDate ?? today));
  const [openDay, setOpenDay] = useState<Date | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  // focus only follows the chosen day when the change came from the keyboard (clicking doesn't steal focus)
  const byKeyboard = useRef(false);

  const days = useMemo(() => monthGrid(ref, weekStart), [ref, weekStart]);
  const map = useMemo(() => byDay(events), [events]);
  const period = useMemo<CalendarPeriod>(() => {
    if (view === 'month') return { start: days[0], end: addDays(days[41], 1), view };
    if (view === 'week') {
      const start = startOfWeek(ref, weekStart);
      return { start, end: addDays(start, 7), view };
    }
    if (view === 'day') return { start: ref, end: addDays(ref, 1), view };
    return { start: new Date(ref.getFullYear(), ref.getMonth(), 1), end: new Date(ref.getFullYear(), ref.getMonth() + 1, 1), view };
  }, [days, ref, view, weekStart]);

  // the `date` prop takes the calendar to that day (only when it changes)
  const dataMs = data ? startOfDay(data).getTime() : null;
  useEffect(() => {
    if (dataMs == null) return;
    setRef(new Date(dataMs));
    setFocus(new Date(dataMs));
  }, [dataMs]);

  const warning = useRef(onPeriodChange);
  warning.current = onPeriodChange;
  useEffect(() => {
    warning.current?.(period);
  }, [period.start.getTime(), period.end.getTime(), period.view]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!byKeyboard.current) return;
    byKeyboard.current = false;
    grid.current?.querySelector<HTMLElement>(`[data-day="${key(focus)}"]`)?.focus();
  }, [focus, ref]);

  /** Previous/next: a month, a week or a day, depending on the view. */
  const goMonth = (n: number) => {
    const next =
      view === 'week' ? addDays(ref, 7 * n) : view === 'day' ? addDays(ref, n) : new Date(ref.getFullYear(), ref.getMonth() + n, 1);
    setRef(next);
    setFocus(next);
  };
  const unit = view === 'week' ? 'week' : view === 'day' ? 'day' : 'month';
  const goToday = () => {
    setRef(today);
    setFocus(today);
  };

  const moveFocus = (e: KeyboardEvent, day: Date) => {
    if (e.altKey) return;
    const target = dayFromKey(e.key, day, weekStart);
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onDayClick?.(day);
      return;
    }
    if (!target) return;
    e.preventDefault();
    byKeyboard.current = true;
    setFocus(target);
    if (target.getMonth() !== ref.getMonth() || target.getFullYear() !== ref.getFullYear()) setRef(new Date(target.getFullYear(), target.getMonth(), 1));
  };

  /* ---- drag and resize ---- */
  const [drag, setDrag] = useState<Drag | null>(null);
  const [announcement, setAnnouncement] = useState('');
  // after dropping, the click the browser fires doesn't open the event
  const clickSuppress = useRef(false);
  // after moving with the keyboard, focus returns to the event when the app hands back the new list
  const focusEvent = useRef<CalendarEvent['id'] | null>(null);
  const change = useRef(onEventChange);
  change.current = onEventChange;
  const canMove = (ev: CalendarEvent) => !!onEventChange && !ev.fixed;
  const startMin = startTime * 60;
  const totalMin = (endTime - startTime) * 60;

  useEffect(() => {
    const id = focusEvent.current;
    if (id == null) return;
    focusEvent.current = null;
    root.current?.querySelector<HTMLElement>(`[data-ev="${CSS.escape(String(id))}"]`)?.focus();
  }, [events]);

  const describe = (ev: CalendarEvent, m: EventChange) =>
    m.type === 'resize' && m.end
      ? interpolate(TEXT.nowEnds, { title: ev.title, time: TIME.format(m.end) })
      : `${ev.title}: ${LONG_DAY.format(m.start)}${ev.allDay ? '' : `, ${TIME.format(m.start)}`}.`;

  const confirm = useCallback((ev: CalendarEvent, m: EventChange) => {
    if (m.start.getTime() === ev.start.getTime() && m.end?.getTime() === ev.end?.getTime()) return false;
    change.current?.(ev, m);
    setAnnouncement(describe(ev, m));
    return true;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const startDrag: StartDrag = (e, ev, mode, day) => {
    if (!canMove(ev) || e.button !== 0 || !e.isPrimary) return;
    if (mode === 'resize') e.stopPropagation();
    const touch = e.pointerType !== 'mouse';
    const x0 = e.clientX;
    const y0 = e.clientY;
    /** Time-grid column under the pointer: the day and the minute (of the day) at its height. */
    const minuteAt = (x: number, y: number) =>
      underPointer(x, y, (el) => {
        const col = el.dataset.col;
        if (!col) return undefined;
        const r = el.getBoundingClientRect();
        return { day: fromKey(col), min: startMin + Math.min(Math.max((y - r.top) / r.height, 0), 1) * totalMin };
      });
    const dayAt = (x: number, y: number) =>
      underPointer(x, y, (el) => {
        const k = el.dataset.day ?? el.dataset.col;
        return k ? fromKey(k) : undefined;
      });
    const grabbed = mode === 'day' ? null : minuteAt(x0, y0);
    let active = false;
    let next: EventChange | null = null;
    let wait = 0;

    const compute = (x: number, y: number): EventChange | null => {
      if (mode === 'day') {
        const target = dayAt(x, y);
        if (!target) return next;
        const n = daysBetween(target, day);
        return { type: 'move', start: addDaysAtTime(ev.start, n), end: ev.end && addDaysAtTime(ev.end, n) };
      }
      const p = minuteAt(x, y);
      if (!p || !grabbed) return next;
      if (mode === 'time') {
        const n = daysBetween(p.day, day);
        const min = roundTo(p.min - grabbed.min);
        return { type: 'move', start: addDaysAtTime(ev.start, n, min), end: ev.end && addDaysAtTime(ev.end, n, min) };
      }
      // resize: the end follows the pointer in its own column, 15 minutes minimum
      const end = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, roundTo(p.min));
      const minValue = new Date(ev.start.getTime() + MIN_STEP * 60000);
      return { type: 'resize', start: ev.start, end: end < minValue ? minValue : end };
    };
    const activate = () => {
      active = true;
      next = { type: mode === 'resize' ? 'resize' : 'move', start: ev.start, end: ev.end };
      setDrag({ ev, new: next });
    };
    const move = (p: PointerEvent) => {
      if (p.pointerId !== e.pointerId) return;
      const away = Math.hypot(p.clientX - x0, p.clientY - y0);
      if (!active) {
        // touch: hold before dragging; moving before that scrolls the page
        if (touch) {
          if (away > 8) endDrag();
          return;
        }
        if (away < 4) return;
        activate();
      }
      const n = compute(p.clientX, p.clientY);
      if (n && (n.start.getTime() !== next?.start.getTime() || n.end?.getTime() !== next?.end?.getTime())) {
        next = n;
        setDrag({ ev, new: n });
      }
    };
    const drop = (p: PointerEvent) => {
      if (p.pointerId !== e.pointerId) return;
      if (active) {
        clickSuppress.current = true;
        window.setTimeout(() => (clickSuppress.current = false), 0);
        if (next) confirm(ev, next);
      }
      endDrag();
    };
    const key = (k: globalThis.KeyboardEvent) => {
      if (k.key === 'Escape') {
        k.preventDefault();
        endDrag();
      }
    };
    // while dragging by touch, the page doesn't scroll; and holding doesn't open the browser menu
    const scrollLock = (t: TouchEvent) => active && t.cancelable && t.preventDefault();
    const withoutMenu = (m: Event) => m.preventDefault();
    const endDrag = () => {
      window.clearTimeout(wait);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', drop);
      window.removeEventListener('pointercancel', endDrag);
      window.removeEventListener('keydown', key, true);
      window.removeEventListener('touchmove', scrollLock);
      window.removeEventListener('contextmenu', withoutMenu, true);
      active = false;
      setDrag(null);
    };
    if (touch) wait = window.setTimeout(activate, 350);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', drop);
    window.addEventListener('pointercancel', endDrag);
    window.addEventListener('keydown', key, true);
    window.addEventListener('touchmove', scrollLock, { passive: false });
    window.addEventListener('contextmenu', withoutMenu, true);
  };

  /** Alt+arrows on the event: ←→ one day; ↑↓ one week (month) or 15 minutes (week and day); Alt+Shift+↑↓ resizes. */
  const keyDownEvent = (e: KeyboardEvent<HTMLElement>, ev: CalendarEvent, inHoursGrid: boolean) => {
    e.stopPropagation();
    if (!e.altKey || !canMove(ev) || !e.key.startsWith('Arrow')) return;
    const side = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
    const vert = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
    let m: EventChange;
    if (e.shiftKey && inHoursGrid && vert && !ev.allDay) {
      const currentEnd = ev.end && ev.end > ev.start ? ev.end : new Date(ev.start.getTime() + 3600000);
      const end = new Date(currentEnd.getTime() + vert * MIN_STEP * 60000);
      if (end.getTime() - ev.start.getTime() < MIN_STEP * 60000) return;
      m = { type: 'resize', start: ev.start, end };
    } else if (side || !inHoursGrid || ev.allDay) {
      const n = side || (inHoursGrid ? 0 : vert * 7);
      if (!n) return;
      m = { type: 'move', start: addDaysAtTime(ev.start, n), end: ev.end && addDaysAtTime(ev.end, n) };
    } else {
      const min = vert * MIN_STEP;
      m = { type: 'move', start: addDaysAtTime(ev.start, 0, min), end: ev.end && addDaysAtTime(ev.end, 0, min) };
    }
    e.preventDefault();
    focusEvent.current = ev.id;
    // an event leaving the visible period takes the calendar along
    if (view === 'month') {
      if (m.start.getMonth() !== ref.getMonth() || m.start.getFullYear() !== ref.getFullYear()) setRef(new Date(m.start.getFullYear(), m.start.getMonth(), 1));
    } else if (m.start < period.start || m.start >= period.end) setRef(startOfDay(m.start));
    if (!confirm(ev, m)) focusEvent.current = null;
  };

  const openEvent = (ev: CalendarEvent) => {
    if (clickSuppress.current) return;
    onEventClick?.(ev);
  };

  const draftEv = useMemo<CalendarEvent | null>(
    () => (draft ? { id: '__rascunho', title: draft.title?.trim() || TEXT.untitled, start: draft.start, end: draft.end, color: draft.color, allDay: draft.allDay } : null),
    [draft],
  );
  const draftDays = useMemo(() => (draftEv ? new Set(byDay([draftEv]).keys()) : null), [draftEv]);
  const draftChip = (ev: CalendarEvent) => (
    <span key="rascunho" className={cx('kl-calendar-event', 'is-draft', `kl-calendar-event--${ev.color ?? 'primary'}`, ev.allDay && 'is-all-day')} aria-hidden="true">
      {!ev.allDay && <span className="kl-calendar-event-time">{TIME.format(ev.start)}</span>}
      <span className="kl-calendar-event-text">{ev.title}</span>
    </span>
  );

  // where the dragged event would land: the month cells it covers
  const targetDays = useMemo(() => {
    if (!drag) return null;
    return new Set(byDay([{ ...drag.ev, start: drag.new.start, end: drag.new.end }]).keys());
  }, [drag]);

  const headers = Array.from({ length: 7 }, (_, i) => (i + weekStart) % 7);
  const title = (() => {
    if (view === 'day') return capitalize(DAY_TITLE.format(ref));
    if (view === 'week') {
      const start = period.start;
      const end = addDays(start, 6);
      // same month: "8 – 14 de novembro de 2026"; otherwise "29 de nov – 5 de dez de 2026"
      if (start.getMonth() === end.getMonth()) return interpolate(TEXT.weekSameMonth, { start: start.getDate(), end: end.getDate(), month: MONTH.format(end) });
      return interpolate(TEXT.weekMonths, { start: WEEK_TITLE.format(start).replace('.', ''), end: WEEK_TITLE.format(end).replace('.', ''), year: end.getFullYear() });
    }
    return capitalize(MONTH.format(ref));
  })();
  /** Inline event (month, all-day strip and the "+N more" list). With `day`, it can be dragged to another day. */
  const chip = (ev: CalendarEvent, full = false, day?: Date, inHoursGrid = false) => {
    const mobile = !!day && canMove(ev);
    return (
      <button
        key={ev.id}
        type="button"
        data-ev={full ? undefined : ev.id}
        className={cx(
          'kl-calendar-event',
          `kl-calendar-event--${ev.color ?? 'primary'}`,
          ev.allDay && 'is-all-day',
          full && 'is-complete',
          mobile && 'is-movable',
          drag?.ev.id === ev.id && 'is-origin',
        )}
        onClick={(e) => {
          e.stopPropagation();
          if (full) setOpenDay(null);
          openEvent(ev);
        }}
        onPointerDown={mobile ? (e) => startDrag(e, ev, 'day', day) : undefined}
        onKeyDown={(e) => (mobile ? keyDownEvent(e, ev, inHoursGrid) : e.stopPropagation())}
        aria-keyshortcuts={mobile ? MONTH_SHORTCUTS : undefined}
        title={`${ev.title} · ${timeText(ev)}${ev.recurrence ? TEXT.repeatsTitle : ''}`}
      >
        {!ev.allDay && <span className="kl-calendar-event-time">{TIME.format(ev.start)}</span>}
        <span className="kl-calendar-event-text">{ev.title}</span>
        {ev.recurrence && <RepeatIcon />}
      </button>
    );
  };

  // list view: days of the month with events, in order
  const listDays = useMemo(() => {
    const start = new Date(ref.getFullYear(), ref.getMonth(), 1);
    const end = new Date(ref.getFullYear(), ref.getMonth() + 1, 1);
    const list: Date[] = [];
    for (let d = start; d < end; d = addDays(d, 1)) if (map.get(key(d))?.length) list.push(d);
    return list;
  }, [map, ref]);

  return (
    <section ref={root} className={cx('kl-calendar', drag && 'is-dragging', className)} aria-label={label}>
      <div className="kl-calendar-bar">
        <div className="kl-calendar-nav">
          <Button label={t.common.today} severity="secondary" appearance="outline" size="small" onClick={goToday} />
          <Button icon="chevron-left" aria-label={TEXT.previous[unit]} tooltip={TEXT.previous[unit]} severity="secondary" appearance="text" size="small" onClick={() => goMonth(-1)} />
          <Button icon="chevron-right" aria-label={TEXT.next[unit]} tooltip={TEXT.next[unit]} severity="secondary" appearance="text" size="small" onClick={() => goMonth(1)} />
          <h2 className="kl-calendar-title" aria-live="polite">
            {title}
          </h2>
        </div>
        {views.length > 1 && (
          <Tabs variant="segmented" active={view} onChange={(v) => setView(v as CalendarView)} label={TEXT.view}>
            {views.map((v) => (
              <Tab key={v} value={v} label={TEXT[v]} />
            ))}
          </Tabs>
        )}
      </div>

      {loading ? (
        <Skeleton height="32rem" />
      ) : view === 'week' || view === 'day' ? (
        <SlotsGrid
          days={view === 'day' ? [ref] : Array.from({ length: 7 }, (_, i) => addDays(period.start, i))}
          map={map}
          today={today}
          now={now}
          startTime={startTime}
          endTime={endTime}
          label={title}
          chip={chip}
          onDayClick={onDayClick}
          onEventClick={openEvent}
          drag={drag}
          canMove={canMove}
          startDrag={startDrag}
          keyDownEvent={keyDownEvent}
          onTimeClick={onTimeClick}
          onTimeSelect={onTimeSelect}
          draft={draftEv}
          draftChip={draftChip}
          onNavigate={goMonth}
        />
      ) : view === 'month' ? (
        <div ref={grid} className="kl-calendar-month" role="grid" aria-label={title} aria-readonly="true">
          <div className="kl-calendar-row kl-calendar-head" role="row">
            {headers.map((d) => (
              <div key={d} className="kl-calendar-head-day" role="columnheader" aria-label={DAY_NAMES[d]}>
                {DAY_SHORT[d]}
              </div>
            ))}
          </div>
          {Array.from({ length: 6 }, (_, s) => (
            <div key={s} className="kl-calendar-row" role="row">
              {days.slice(s * 7, s * 7 + 7).map((day) => {
                const list = map.get(key(day)) ?? [];
                const outside = day.getMonth() !== ref.getMonth();
                const isToday = sameDay(day, today);
                const remainder = list.length - maxByDay;
                const visible = remainder > 0 ? list.slice(0, maxByDay - 1) : list;
                const rest = list.length - visible.length;
                return (
                  <div
                    key={key(day)}
                    data-day={key(day)}
                    role="gridcell"
                    tabIndex={sameDay(day, focus) ? 0 : -1}
                    aria-selected={sameDay(day, focus)}
                    aria-current={isToday ? 'date' : undefined}
                    aria-label={`${LONG_DAY.format(day)}${list.length ? `, ${pluralize(language, list.length, TEXT.eventCount)}` : ''}`}
                    className={cx('kl-calendar-day', outside && 'is-outside', isToday && 'is-today', onDayClick && 'is-clickable', targetDays?.has(key(day)) && 'is-target')}
                    onClick={() => {
                      setFocus(day);
                      onDayClick?.(day);
                    }}
                    onKeyDown={(e) => moveFocus(e, day)}
                  >
                    <span className="kl-calendar-num" aria-hidden="true">
                      {day.getDate()}
                    </span>
                    <div className="kl-calendar-events">
                      {visible.map((ev) => chip(ev, false, day))}
                      {draftEv && draftDays?.has(key(day)) && draftChip(draftEv)}
                      {rest > 0 && (
                        <button
                          type="button"
                          className="kl-calendar-more"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenDay(day);
                          }}
                          onKeyDown={(e) => e.stopPropagation()}
                        >
                          {interpolate(TEXT.more, { n: rest })}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      ) : listDays.length ? (
        <ol className="kl-calendar-list">
          {listDays.map((day) => (
            <li key={key(day)} className={cx('kl-calendar-list-day', sameDay(day, today) && 'is-today')}>
              <h3 className="kl-calendar-list-date">
                <span>{capitalize(LONG_DAY.format(day))}</span>
                {sameDay(day, today) && <span className="kl-calendar-list-today">{TEXT.today}</span>}
              </h3>
              <ul className="kl-calendar-list-events">
                {map.get(key(day))!.map((ev) => (
                  <li key={ev.id}>
                    <button type="button" className="kl-calendar-list-item" onClick={() => onEventClick?.(ev)}>
                      <span className={cx('kl-calendar-dot', `kl-calendar-event--${ev.color ?? 'primary'}`)} aria-hidden="true" />
                      <span className="kl-calendar-list-time">{timeText(ev)}</span>
                      <span className="kl-calendar-list-title">
                        {ev.title}
                        {ev.recurrence && <RepeatIcon />}
                      </span>
                      {ev.category && <span className="kl-calendar-list-cat">{ev.category}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      ) : (
        <EmptyState title={emptyText} icon="calendar" />
      )}

      <span className="kl-sr" aria-live="polite">
        {announcement}
      </span>

      <Dialog open={!!openDay} onClose={() => setOpenDay(null)} title={openDay ? capitalize(LONG_DAY.format(openDay)) : ''} icon="calendar" size="small">
        <div className="kl-calendar-day-all">{openDay && (map.get(key(openDay)) ?? []).map((ev) => chip(ev, true))}</div>
      </Dialog>
    </section>
  );
}

/** Recurring-event icon (with text for screen readers). */
function RepeatIcon() {
  return (
    <span className="kl-calendar-repeat" title={TEXT.repeats}>
      <Icon icon="refresh-cw" />
      <span className="kl-sr">{TEXT.repeatsSr}</span>
    </span>
  );
}

interface SlotsGridProps {
  days: Date[];
  map: Map<string, CalendarEvent[]>;
  today: Date;
  now: Date;
  startTime: number;
  endTime: number;
  label: string;
  chip: (ev: CalendarEvent, full: boolean, day: Date, inHoursGrid: boolean) => ReactNode;
  onDayClick?: (day: Date) => void;
  onEventClick?: (event: CalendarEvent) => void;
  onTimeClick?: (dateTime: Date) => void;
  onTimeSelect?: (range: TimeRange) => void;
  draft: CalendarEvent | null;
  draftChip: (ev: CalendarEvent) => ReactNode;
  /** Leaving through the edge with the keyboard: previous or next week (or day). */
  onNavigate: (n: number) => void;
  drag: Drag | null;
  canMove: (ev: CalendarEvent) => boolean;
  startDrag: StartDrag;
  keyDownEvent: (e: KeyboardEvent<HTMLElement>, ev: CalendarEvent, inHoursGrid: boolean) => void;
}

/** Week or day: all-day strip and, below it, events positioned by time. */
function SlotsGrid({
  days,
  map,
  today,
  now,
  startTime,
  endTime,
  label,
  chip,
  onDayClick,
  onEventClick,
  onTimeClick,
  onTimeSelect,
  draft,
  draftChip,
  onNavigate,
  drag,
  canMove,
  startDrag,
  keyDownEvent,
}: SlotsGridProps) {
  const lang = useLanguage();
  // keyboard cursor: a 30-minute slot (column day + slot)
  const slotCount = (endTime - startTime) * 2;
  const todayIndex = days.findIndex((d) => sameDay(d, today));
  // n: how many 30-minute slots the cursor covers (Shift+↑↓, with `onTimeSelect`)
  const [cursor, setCursor] = useState(() => ({
    d: Math.max(0, todayIndex),
    f: Math.min(slotCount - 1, Math.max(0, (now.getHours() - startTime) * 2)),
    n: 1,
  }));
  const cursorEl = useRef<HTMLDivElement>(null);
  const focusCursor = useRef(false);
  const dc = Math.min(cursor.d, days.length - 1);
  useEffect(() => {
    if (!focusCursor.current) return;
    focusCursor.current = false;
    cursorEl.current?.focus();
  });
  const cursorDate = (bands = 0) => {
    const day = days[dc];
    const min = startTime * 60 + (cursor.f + bands) * 30;
    return new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(min / 60), min % 60);
  };
  const eventsInCursor = () => {
    const start = startTime * 60 + cursor.f * 30;
    return position(map.get(key(days[dc])) ?? [], days[dc]).filter((it) => it.start < start + 30 && it.end > start);
  };
  const keyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    let { f, n } = cursor;
    let nd = dc;
    if (e.shiftKey && onTimeSelect && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      n = e.key === 'ArrowDown' ? Math.min(slotCount - f, n + 1) : Math.max(1, n - 1);
    } else if (e.key === 'ArrowUp') f = Math.max(0, f - 1);
    else if (e.key === 'ArrowDown') f = Math.min(slotCount - 1, f + 1);
    else if (e.key === 'Home') f = 0;
    else if (e.key === 'End') f = slotCount - 1;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      nd = dc + (e.key === 'ArrowLeft' ? -1 : 1);
      // left through the edge: neighboring week (or day), with the cursor at the other end
      if (nd < 0 || nd >= days.length) {
        onNavigate(nd < 0 ? -1 : 1);
        nd = nd < 0 ? days.length - 1 : 0;
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const atTime = eventsInCursor();
      if (onTimeSelect) onTimeSelect({ start: cursorDate(), end: cursorDate(cursor.n) });
      else if (onTimeClick) onTimeClick(cursorDate());
      else if (atTime.length) onEventClick?.(atTime[0].ev);
      return;
    } else return;
    e.preventDefault();
    focusCursor.current = true;
    // moving the cursor goes back to half an hour; Shift+↑↓ only change the size
    setCursor({ d: nd, f, n: e.shiftKey ? n : 1 });
  };
  const cursorText = (() => {
    const dt = cursorDate();
    const n = eventsInCursor();
    const until = cursor.n > 1 ? interpolate(TEXT.until, { time: TIME.format(cursorDate(cursor.n)) }) : '';
    return `${LONG_DAY.format(dt)}, ${TIME.format(dt)}${until}${n.length ? `, ${n.map((it) => it.ev.title).join(', ')}` : TEXT.free}`;
  })();
  const hours = Array.from({ length: endTime - startTime }, (_, i) => startTime + i);
  const startMin = startTime * 60;
  const endMin = endTime * 60;
  const total = endMin - startMin;
  const pct = (min: number) => `${((Math.min(Math.max(min, startMin), endMin) - startMin) / total) * 100}%`;
  const allDay = days.map((d) => (map.get(key(d)) ?? []).filter((e) => e.allDay));
  const draftDays = draft ? new Set(byDay([draft]).keys()) : null;
  const hasAllDay = allDay.some((l) => l.length > 0) || !!draft?.allDay;
  const draggedEv = drag ? { ...drag.ev, start: drag.new.start, end: drag.new.end } : null;
  const draggedDays = draggedEv ? new Set(byDay([draggedEv]).keys()) : null;
  const allDayTarget = draggedEv?.allDay ? draggedDays : null;
  const minNow = now.getHours() * 60 + now.getMinutes();
  const style = { '--cal-dias': days.length } as CSSProperties;
  const helpId = `kl-cal-help-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const atHour = (day: Date, min: number) => new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, min);
  const clickTime = (e: MouseEvent<HTMLDivElement>, day: Date) => {
    if (e.target !== e.currentTarget || didSelect.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const min = startMin + Math.floor((((e.clientY - r.top) / r.height) * total) / 30) * 30;
    if (onTimeSelect) onTimeSelect({ start: atHour(day, min), end: atHour(day, min + 30) });
    else onTimeClick?.(atHour(day, min));
  };

  // dragging over empty slots: picks a range (mouse and pen; on touch, a tap picks the half hour)
  const [selection, setSelection] = useState<{ day: Date; start: number; end: number } | null>(null);
  const didSelect = useRef(false);
  const startSelection = (e: PointerEventReact<HTMLDivElement>, day: Date) => {
    if (!onTimeSelect || e.target !== e.currentTarget || e.button !== 0 || e.pointerType === 'touch') return;
    e.preventDefault();
    const r = e.currentTarget.getBoundingClientRect();
    const minuteAt = (y: number) => startMin + Math.min(Math.max((y - r.top) / r.height, 0), 1) * total;
    const a = Math.floor(minuteAt(e.clientY) / MIN_STEP) * MIN_STEP;
    const y0 = e.clientY;
    let current: { day: Date; start: number; end: number } | null = null;
    const move = (p: PointerEvent) => {
      if (p.pointerId !== e.pointerId || (!current && Math.abs(p.clientY - y0) < 4)) return;
      const b = minuteAt(p.clientY);
      const start = b < a ? Math.floor(b / MIN_STEP) * MIN_STEP : a;
      const end = b < a ? a + MIN_STEP : Math.max(a + MIN_STEP, Math.ceil(b / MIN_STEP) * MIN_STEP);
      if (current && current.start === start && current.end === end) return;
      current = { day, start, end };
      setSelection(current);
    };
    const drop = (p: PointerEvent) => {
      if (p.pointerId !== e.pointerId) return;
      const s = current;
      endDrag();
      if (!s) return;
      didSelect.current = true;
      window.setTimeout(() => (didSelect.current = false), 0);
      onTimeSelect({ start: atHour(s.day, s.start), end: atHour(s.day, s.end) });
    };
    const key = (k: globalThis.KeyboardEvent) => {
      if (k.key !== 'Escape' || !current) return;
      k.preventDefault();
      // cancelled: the click that comes on release doesn't pick anything either
      didSelect.current = true;
      window.setTimeout(() => (didSelect.current = false), 0);
      endDrag();
    };
    const endDrag = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', drop);
      window.removeEventListener('pointercancel', endDrag);
      window.removeEventListener('keydown', key, true);
      current = null;
      setSelection(null);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', drop);
    window.addEventListener('pointercancel', endDrag);
    window.addEventListener('keydown', key, true);
  };
  const rangeText = (day: Date, start: number, end: number) => `${TIME.format(atHour(day, start))}–${TIME.format(atHour(day, end))}`;

  return (
    <div className={cx('kl-calendar-hours', days.length === 1 && 'kl-calendar-hours--day', selection && 'is-selecting')} style={style} role="grid" aria-label={label} aria-readonly="true">
      <div className="kl-calendar-hours-row kl-calendar-hours-head" role="row">
        <div className="kl-calendar-hours-corner" aria-hidden="true" />
        {days.map((d) => (
          <div key={key(d)} role="columnheader" className={cx('kl-calendar-hours-day', sameDay(d, today) && 'is-today')}>
            <button type="button" className="kl-calendar-hours-day-btn" onClick={() => onDayClick?.(d)} aria-label={LONG_DAY.format(d)} aria-current={sameDay(d, today) ? 'date' : undefined}>
              <span className="kl-calendar-hours-day-name">{DAY_SHORT[d.getDay()]}</span>
              <span className="kl-calendar-hours-day-num">{d.getDate()}</span>
            </button>
          </div>
        ))}
      </div>
      {hasAllDay && (
        <div className="kl-calendar-hours-row kl-calendar-hours-whole" role="row">
          <div className="kl-calendar-hours-corner kl-calendar-hours-label">{TEXT.allDay}</div>
          {days.map((d, i) => (
            <div key={key(d)} role="gridcell" data-day={key(d)} className={cx('kl-calendar-hours-whole-cell', allDayTarget?.has(key(d)) && 'is-target')}>
              {allDay[i].map((ev) => chip(ev, false, d, true))}
              {draft?.allDay && draftDays?.has(key(d)) && draftChip(draft)}
            </div>
          ))}
        </div>
      )}
      <span id={helpId} className="kl-sr">
        {TEXT.timeHelp}
        {onTimeSelect ? TEXT.sizeHelp : ''}
        {TEXT.enterHelp}
      </span>
      <div className="kl-calendar-hours-row kl-calendar-hours-body" role="row">
        <div className="kl-calendar-hours-scale" aria-hidden="true">
          {hours.map((h) => (
            <span key={h} className="kl-calendar-hours-brand">
              {String(h).padStart(2, '0')}:00
            </span>
          ))}
        </div>
        {days.map((d, i) => {
          const items = position(map.get(key(d)) ?? [], d).filter((it) => it.end > startMin && it.start < endMin);
          const isToday = sameDay(d, today) && sameDay(d, now);
          return (
            <div
              key={key(d)}
              role="gridcell"
              data-col={key(d)}
              aria-label={`${LONG_DAY.format(d)}${items.length ? `, ${pluralize(lang, items.length, TEXT.eventCount)}` : ''}`}
              className={cx('kl-calendar-hours-col', sameDay(d, today) && 'is-today', (onTimeClick || onTimeSelect) && 'is-clickable')}
              onClick={(e) => clickTime(e, d)}
              onPointerDown={(e) => startSelection(e, d)}
            >
              {items.map((it) => {
                const mobile = canMove(it.ev);
                // the resize handle only shows on the day the event ends
                const endsHere = !it.ev.end || it.ev.end <= addDays(d, 1);
                return (
                  <button
                    key={it.ev.id}
                    type="button"
                    data-ev={it.ev.id}
                    className={cx(
                      'kl-calendar-block',
                      `kl-calendar-event--${it.ev.color ?? 'primary'}`,
                      it.end - it.start < 45 && 'is-short',
                      days.length > 1 && it.cols >= 3 && 'is-narrow',
                      mobile && 'is-movable',
                      drag?.ev.id === it.ev.id && 'is-origin',
                    )}
                    style={{
                      top: pct(it.start),
                      height: `calc(${pct(it.end)} - ${pct(it.start)} - 0.125rem)`,
                      left: `calc(${(it.col / it.cols) * 100}% + 0.125rem)`,
                      width: `calc(${100 / it.cols}% - 0.25rem)`,
                    }}
                    onClick={() => onEventClick?.(it.ev)}
                    onPointerDown={mobile ? (e) => startDrag(e, it.ev, 'time', d) : undefined}
                    onKeyDown={(e) => keyDownEvent(e, it.ev, true)}
                    aria-keyshortcuts={mobile ? TIME_SHORTCUTS : undefined}
                    title={`${it.ev.title} · ${timeText(it.ev)}${it.ev.recurrence ? ' · repete' : ''}`}
                  >
                    <span className="kl-calendar-block-title">
                      {it.ev.title}
                      {it.ev.recurrence && <RepeatIcon />}
                    </span>
                    <span className="kl-calendar-block-time">{timeText(it.ev)}</span>
                    {mobile && endsHere && (
                      <span className="kl-calendar-block-handle" aria-hidden="true" onPointerDown={(e) => startDrag(e, it.ev, 'resize', d)} />
                    )}
                  </button>
                );
              })}
              {draggedEv &&
                !draggedEv.allDay &&
                position([draggedEv], d)
                  .filter((it) => draggedDays?.has(key(d)) && it.end > startMin && it.start < endMin)
                  .map((it) => (
                    <div
                      key="fantasma"
                      className={cx('kl-calendar-block', 'is-ghost', `kl-calendar-event--${it.ev.color ?? 'primary'}`, it.end - it.start < 45 && 'is-short')}
                      style={{ top: pct(it.start), height: `calc(${pct(it.end)} - ${pct(it.start)} - 0.125rem)` }}
                      aria-hidden="true"
                    >
                      <span className="kl-calendar-block-title">{it.ev.title}</span>
                      <span className="kl-calendar-block-time">{timeText(it.ev)}</span>
                    </div>
                  ))}
              {selection && sameDay(selection.day, d) && (
                <div
                  className={cx('kl-calendar-block', 'is-ghost', 'is-selection', selection.end - selection.start < 45 && 'is-short')}
                  style={{ top: pct(selection.start), height: `calc(${pct(selection.end)} - ${pct(selection.start)} - 0.125rem)` }}
                  aria-hidden="true"
                >
                  <span className="kl-calendar-block-time">{rangeText(d, selection.start, selection.end)}</span>
                </div>
              )}
              {draft &&
                !draft.allDay &&
                draftDays?.has(key(d)) &&
                position([draft], d)
                  .filter((it) => it.end > startMin && it.start < endMin)
                  .map((it) => (
                    <div
                      key="rascunho"
                      className={cx('kl-calendar-block', 'is-ghost', 'is-draft', `kl-calendar-event--${it.ev.color ?? 'primary'}`, it.end - it.start < 45 && 'is-short')}
                      style={{ top: pct(it.start), height: `calc(${pct(it.end)} - ${pct(it.start)} - 0.125rem)` }}
                      aria-hidden="true"
                    >
                      <span className="kl-calendar-block-title">{it.ev.title}</span>
                      <span className="kl-calendar-block-time">{timeText(it.ev)}</span>
                    </div>
                  ))}
              {i === dc && (
                <div
                  ref={cursorEl}
                  className="kl-calendar-cursor"
                  style={{ top: pct(startMin + cursor.f * 30), height: `calc(${pct(startMin + (cursor.f + cursor.n) * 30)} - ${pct(startMin + cursor.f * 30)})` }}
                  tabIndex={0}
                  role="gridcell"
                  aria-label={cursorText}
                  aria-describedby={helpId}
                  onKeyDown={keyDown}
                />
              )}
              {isToday && minNow >= startMin && minNow <= endMin && (
                <div className="kl-calendar-now" style={{ top: pct(minNow) }} role="img" aria-label={interpolate(TEXT.now, { time: TIME.format(now) })} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
