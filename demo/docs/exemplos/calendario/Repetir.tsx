import { useMemo, useState } from 'react';
import { Calendar, MiniCalendar, expandRecurrence, type CalendarPeriod } from '../../../../src';

// the series lives in the app: the base event and the rule
const hoje = new Date();
const reuniao = {
  base: { id: 'reuniao', title: 'Reunião de vendas', start: new Date(hoje.getFullYear(), hoje.getMonth(), 1, 9), end: new Date(hoje.getFullYear(), hoje.getMonth(), 1, 10) },
  regra: { frequency: 'weekly' as const, weekdays: [1, 4] },
};

export default function Exemplo() {
  const [periodo, setPeriodo] = useState<CalendarPeriod | null>(null);
  const [dia, setDia] = useState(hoje);
  // only the occurrences of the visible period
  const eventos = useMemo(() => (periodo ? expandRecurrence(reuniao.base, reuniao.regra, periodo) : []), [periodo]);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-start' }}>
      <MiniCalendar value={dia} onSelect={setDia} featured={periodo?.view === 'week' ? periodo : null} />
      <div style={{ flex: '1 1 30rem', minWidth: 0 }}>
        <Calendar label="Reuniões" events={eventos} defaultView="week" date={dia} onPeriodChange={setPeriodo} />
      </div>
    </div>
  );
}
