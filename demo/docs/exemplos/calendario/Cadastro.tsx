import { useMemo, useRef, useState } from 'react';
import {
  Button,
  Calendar,
  DateField,
  TimeField,
  CheckboxField,
  SelectField,
  TextField,
  Form,
  FormSection,
  expandRecurrence,
  type EventColor,
  type CalendarEvent,
  type CalendarPeriod,
  type CalendarDraft,
  type RecurrenceRule,
} from '../../../../src';

/* ---------- event form ---------- */

export type Repeat = 'none' | 'daily' | 'weekdays' | 'weekly' | 'monthly' | 'yearly';

export interface EventData {
  title: string;
  category: string;
  allDay: boolean;
  /** `yyyy-mm-dd` (the `DateField` value). */
  data: string;
  /** `HH:mm` (the `TimeField` value). */
  start: string;
  end: string;
  repeat: Repeat;
}

/** The category sets the event's color. */
export const CATEGORIES: { value: string; label: string; color: EventColor }[] = [
  { value: 'Reunião', label: 'Reunião', color: 'primary' },
  { value: 'Visita', label: 'Visita', color: 'chart-4' },
  { value: 'Entrega', label: 'Entrega', color: 'success' },
  { value: 'Ligação', label: 'Ligação', color: 'info' },
  { value: 'Financeiro', label: 'Financeiro', color: 'danger' },
  { value: 'Marketing', label: 'Marketing', color: 'chart-2' },
];
const colorOf = (category: string): EventColor => CATEGORIES.find((c) => c.value === category)?.color ?? 'primary';

const p2 = (n: number) => String(n).padStart(2, '0');
const isoDate = (d: Date) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const hhmm = (d: Date) => `${p2(d.getHours())}:${p2(d.getMinutes())}`;
const DAY_NAME = ['aos domingos', 'às segundas', 'às terças', 'às quartas', 'às quintas', 'às sextas', 'aos sábados'];
const MONTH_DAY = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' });

/** Form filled from a time slot (or from an existing event). */
export function formDataOf(start: Date, end?: Date, extra: Partial<EventData> = {}): EventData {
  const f = end ?? new Date(start.getTime() + 3600000);
  return { title: '', category: 'Reunião', allDay: false, data: isoDate(start), start: hhmm(start), end: hhmm(f), repeat: 'none', ...extra };
}

/** Form dates; `null` if the date or times don't add up (end before start). */
export function datesOf(d: EventData): { start: Date; end?: Date } | null {
  const [a, m, day] = d.data.split('-').map(Number);
  if (!a || !m || !day) return null;
  if (d.allDay) return { start: new Date(a, m - 1, day) };
  const [hi, mi] = d.start.split(':').map(Number);
  const [hf, mf] = d.end.split(':').map(Number);
  const start = new Date(a, m - 1, day, hi, mi);
  const end = new Date(a, m - 1, day, hf, mf);
  return Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start ? null : { start, end };
}

export function ruleOf(repeat: Repeat): RecurrenceRule | null {
  if (repeat === 'none') return null;
  if (repeat === 'weekdays') return { frequency: 'weekly', weekdays: [1, 2, 3, 4, 5] };
  return { frequency: repeat };
}

export function repeatOf(rule: RecurrenceRule): Repeat {
  if (rule.frequency === 'weekly' && rule.weekdays?.join() === '1,2,3,4,5') return 'weekdays';
  return rule.frequency;
}

/** The dashed draft on the calendar while the form is open. */
export function draftOf(d: EventData | null): CalendarDraft | null {
  const dates = d && datesOf(d);
  return dates ? { ...dates, title: d.title, color: colorOf(d.category), allDay: d.allDay } : null;
}

export interface EventDialogProps {
  data: EventData | null;
  onChange: (d: EventData) => void;
  onSave: (d: EventData) => void;
  onClose: () => void;
  /** Editing: shows Delete. */
  editing?: boolean;
  /** Editing an occurrence of a series: Delete offers just this day or the whole series. */
  fromSeries?: boolean;
  onDelete?: (all: boolean) => void;
}

/** Creating and editing an event in a `Form` inside a dialog. */
export function EventDialog({ data: dados, onChange, onSave, onClose, editing, fromSeries, onDelete }: EventDialogProps) {
  const [attempted, setAttempted] = useState(false);
  if (!dados) return null;
  const change = (partial: Partial<EventData>) => onChange({ ...dados, ...partial });
  const badTime = !dados.allDay && !datesOf(dados);
  const day = datesOf({ ...dados, allDay: true })?.start;
  const repeatOptions: { value: Repeat; label: string }[] = [
    { value: 'none', label: 'Não repete' },
    { value: 'daily', label: 'Todo dia' },
    { value: 'weekdays', label: 'Dias úteis (segunda a sexta)' },
    { value: 'weekly', label: day ? `Toda semana, ${DAY_NAME[day.getDay()]}` : 'Toda semana' },
    { value: 'monthly', label: day ? `Todo mês, no dia ${day.getDate()}` : 'Todo mês' },
    { value: 'yearly', label: day ? `Todo ano, em ${MONTH_DAY.format(day)}` : 'Todo ano' },
  ];
  const save = () => {
    setAttempted(true);
    if (!dados.title.trim() || !datesOf(dados)) return;
    setAttempted(false);
    onSave(dados);
  };
  const close = () => {
    setAttempted(false);
    onClose();
  };

  return (
    <Form
      layout="modal"
      entity="evento"
      mode={editing ? 'edit' : 'create'}
      icon="calendar"
      size="medium"
      open
      onCancel={close}
      onSave={save}
      actions={
        editing &&
        onDelete && (
          <>
            {fromSeries && <Button label="Excluir só este dia" severity="danger" appearance="text" onClick={() => onDelete(false)} />}
            <Button label={fromSeries ? 'Excluir a série' : 'Excluir'} icon="trash-2" severity="danger" appearance="text" onClick={() => onDelete(true)} />
          </>
        )
      }
    >
      <FormSection legend="Evento" icon="calendar" columns={3}>
        <TextField
          className="kl-col-full"
          label="Título"
          required
          autoFocus
          value={dados.title}
          onChange={(title) => change({ title })}
          error={attempted && !dados.title.trim() ? 'Informe o título.' : undefined}
        />
        <SelectField label="Categoria" options={CATEGORIES} value={dados.category} onChange={(category) => change({ category: category ?? 'Reunião' })} />
        <SelectField
          className="kl-col-2"
          label="Repete"
          options={repeatOptions}
          value={dados.repeat}
          onChange={(repeat) => change({ repeat: repeat ?? 'none' })}
          tooltip={fromSeries ? 'As mudanças valem para toda a série.' : undefined}
        />
        <CheckboxField className="kl-col-full" appearance="switch" label="Dia inteiro" value={dados.allDay} onChange={(allDay) => change({ allDay })} />
        <DateField label={dados.repeat === 'none' ? 'Data' : 'Começa em'} required value={dados.data} onChange={(data) => change({ data })} />
        {!dados.allDay && (
          <>
            <TimeField label="Início" value={dados.start} onChange={(start) => change({ start })} />
            <TimeField label="Fim" value={dados.end} onChange={(end) => change({ end })} error={badTime ? 'O fim vem depois do início.' : undefined} />
          </>
        )}
      </FormSection>
    </Form>
  );
}

/* ---------- schedule: standalone events + series, stored by the app ---------- */

export interface Series {
  base: CalendarEvent;
  rule: RecurrenceRule;
  exceptions: Date[];
}

/** What's open in the dialog: a new event, a standalone one or a series (and the day of the clicked occurrence). */
type Editing = { type: 'create' } | { type: 'standalone'; id: CalendarEvent['id'] } | { type: 'series'; id: CalendarEvent['id']; day: Date };

/** Schedule state and the dialog's actions; the demo uses the same hook. */
export function useSchedule(initial: { standalone?: CalendarEvent[]; series?: Series[] } = {}) {
  const [standalone, setStandalone] = useState<CalendarEvent[]>(initial.standalone ?? []);
  const [series, setSeries] = useState<Series[]>(initial.series ?? []);
  const [period, setPeriod] = useState<CalendarPeriod | null>(null);
  const [data, setData] = useState<EventData | null>(null);
  const [editing, setEditing] = useState<Editing>({ type: 'create' });
  const next = useRef(1);
  const newId = () => `novo-${next.current++}`;

  const events = useMemo(() => {
    if (!period) return standalone;
    return [...series.flatMap((s) => expandRecurrence(s.base, { ...s.rule, exceptions: s.exceptions }, period)), ...standalone];
  }, [standalone, series, period]);

  const create = (start: Date, end?: Date, allDay = false) => {
    setEditing({ type: 'create' });
    setData(formDataOf(start, end, { allDay }));
  };
  const open = (ev: CalendarEvent) => {
    const s = ev.series != null ? series.find((x) => x.base.id === ev.series) : undefined;
    const base = s?.base ?? ev;
    setEditing(s ? { type: 'series', id: s.base.id, day: ev.start } : { type: 'standalone', id: ev.id });
    setData(
      formDataOf(base.start, base.end, { title: base.title, category: base.category ?? 'Reunião', allDay: !!base.allDay, repeat: s ? repeatOf(s.rule) : 'none' }),
    );
  };
  const close = () => setData(null);

  const save = (d: EventData) => {
    const dates = datesOf(d)!;
    const rule = ruleOf(d.repeat);
    const id = editing.type === 'create' ? newId() : editing.id;
    const ev: CalendarEvent = { id, title: d.title.trim(), category: d.category, color: colorOf(d.category), allDay: d.allDay, ...dates };
    // takes the event out of where it was and puts it back (standalone or series, per "Repeats")
    const exceptions = editing.type === 'series' ? (series.find((s) => s.base.id === id)?.exceptions ?? []) : [];
    setStandalone((l) => [...l.filter((e) => e.id !== id), ...(rule ? [] : [ev])]);
    setSeries((l) => [...l.filter((s) => s.base.id !== id), ...(rule ? [{ base: ev, rule, exceptions }] : [])]);
    setData(null);
  };
  const remove = (all: boolean) => {
    if (editing.type === 'standalone') setStandalone((l) => l.filter((e) => e.id !== editing.id));
    if (editing.type === 'series') {
      const { id, day } = editing;
      setSeries((l) => (all ? l.filter((s) => s.base.id !== id) : l.map((s) => (s.base.id === id ? { ...s, exceptions: [...s.exceptions, day] } : s))));
    }
    setData(null);
  };

  return {
    events,
    standalone,
    series,
    period,
    setPeriod,
    setStandalone,
    setSeries,
    create: create,
    open,
    /** `DialogoEvento` props. */
    dialog: {
      data,
      onChange: setData,
      onSave: save,
      onClose: close,
      editing: editing.type !== 'create',
      fromSeries: editing.type === 'series',
      onDelete: remove,
    } satisfies EventDialogProps,
    /** The dashed draft only shows when creating. */
    draft: editing.type === 'create' ? draftOf(data) : null,
  };
}

export default function Example() {
  const schedule = useSchedule();
  return (
    <>
      <Calendar
        label="Agenda"
        events={schedule.events}
        defaultView="week"
        onPeriodChange={schedule.setPeriod}
        // dragging over empty slots picks the range; a click, the half hour
        onTimeSelect={({ start, end }) => schedule.create(start, end)}
        onDayClick={(day) => schedule.create(new Date(day.getFullYear(), day.getMonth(), day.getDate(), 9))}
        onEventClick={schedule.open}
        draft={schedule.draft}
      />
      <EventDialog {...schedule.dialog} />
    </>
  );
}
