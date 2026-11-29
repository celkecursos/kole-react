import { useState } from 'react';
import { DateField, DateTimeField, TimeField, IntegerField, CurrencyField } from '../../../../src';

export default function Example() {
  const [price, setPrice] = useState<number | null>(1250.9);
  const [stock, setStock] = useState<number | null>(12);
  const [data, setData] = useState('2026-07-01');
  const [time, setTime] = useState('');
  const [schedule, setSchedule] = useState('');

  return (
    <div className="demo-grade-2">
      {/* currency and integer work with number, not text */}
      <CurrencyField label="Preço" value={price} onChange={setPrice} tooltip={`valor: ${price ?? 'null'}`} />
      <IntegerField label="Estoque" value={stock} onChange={setStock} />
      {/* ISO dates: YYYY-MM-DD, HH:MM, YYYY-MM-DDTHH:MM */}
      <DateField label="Entrega" value={data} onChange={setData} />
      <TimeField label="Horário" value={time} onChange={setTime} />
      <DateTimeField label="Agendamento" value={schedule} onChange={setSchedule} />
    </div>
  );
}
