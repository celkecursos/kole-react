import { useState } from 'react';
import { DateField, Details } from '../../../../src';

// the field's value is always ISO 8601 (year-month-day); each country only shows it its own way
const show = (iso: string, locale: string) =>
  iso ? new Intl.DateTimeFormat(locale, { timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`)) : '—';

export default function Example() {
  const [date, setDate] = useState('2026-07-01');

  return (
    <div className="demo-stack-p">
      <div className="demo-grid-2">
        <DateField label="Data de entrega" value={date} onChange={setDate} />
      </div>
      <div className="demo-grid">
        <Details label="Valor do campo (ISO: ano-mês-dia)" value={date || '—'} />
        <Details label="Estados Unidos (mês/dia/ano)" value={show(date, 'en-US')} />
        <Details label="Brasil (dia/mês/ano)" value={show(date, 'pt-BR')} />
        <Details label="Espanha (dia/mês/ano)" value={show(date, 'es-ES')} />
      </div>
    </div>
  );
}
