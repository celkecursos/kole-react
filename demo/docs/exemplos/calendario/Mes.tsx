import { Calendar } from '../../../../src';
import { eventosExemplo } from './eventos';

export default function Exemplo() {
  return (
    <Calendar
      label="Agenda"
      events={eventosExemplo()}
      defaultView="month"
      onEventClick={(evento) => console.log('abrir', evento.title)}
      onDayClick={(dia) => console.log('novo evento em', dia)}
    />
  );
}
