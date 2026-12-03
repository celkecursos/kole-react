import { useMemo, useState } from 'react';
import { Calendar, MiniCalendar, expandRecurrence, type CalendarPeriod } from '../../../../src';

// the series lives in the app: the base event and the rule
const today = new Date();
const meeting = {
  base: { id: 'meeting', title: 'Reunião de vendas', start: new Date(today.getFullYear(), today.getMonth(), 1, 9), end: new Date(today.getFullYear(), today.getMonth(), 1, 10) },
  rule: { frequency: 'weekly' as const, weekdays: [1, 4] },
};

export default function Example() {
  const [period, setPeriod] = useState<CalendarPeriod | null>(null);
  const [day, setDay] = useState(today);
  // only the occurrences of the visible period
  const events = useMemo(() => (period ? expandRecurrence(meeting.base, meeting.rule, period) : []), [period]);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-start' }}>
      <MiniCalendar value={day} onSelect={setDay} featured={period?.view === 'week' ? period : null} />
      <div style={{ flex: '1 1 30rem', minWidth: 0 }}>
        <Calendar label="Reuniões" events={events} defaultView="week" date={day} onPeriodChange={setPeriod} />
      </div>
    </div>
  );
}
