import { useState } from 'react';
import { Calendar, type CalendarEvent } from '../../../../src';
import { sampleEvents } from './eventos';

export default function Example() {
  const [events, setEvents] = useState(sampleEvents);
  return (
    <Calendar
      label="Agenda editável"
      events={events}
      defaultView="week"
      // drag to another day or time, or resize by the bottom edge
      onEventChange={(event: CalendarEvent, { start, end }) =>
        setEvents((list) => list.map((e) => (e.id === event.id ? { ...e, start, end } : e)))
      }
    />
  );
}
