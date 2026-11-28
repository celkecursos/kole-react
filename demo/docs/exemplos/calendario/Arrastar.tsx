import { useState } from 'react';
import { Calendar, type CalendarEvent } from '../../../../src';
import { eventosExemplo } from './eventos';

export default function Exemplo() {
  const [eventos, setEventos] = useState(eventosExemplo);
  return (
    <Calendar
      label="Agenda editável"
      events={eventos}
      defaultView="week"
      // arrastar para outro dia ou horário, ou esticar pela borda de baixo
      onEventChange={(evento: CalendarEvent, { start: inicio, end: fim }) =>
        setEventos((lista) => lista.map((e) => (e.id === evento.id ? { ...e, start: inicio, end: fim } : e)))
      }
    />
  );
}
