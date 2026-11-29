import { Calendar } from '../../../../src';
import { sampleEvents } from './eventos';

export default function Example() {
  return (
    <Calendar
      label="Agenda"
      events={sampleEvents()}
      defaultView="month"
      onEventClick={(event) => console.log('abrir', event.title)}
      onDayClick={(day) => console.log('novo evento em', day)}
    />
  );
}
