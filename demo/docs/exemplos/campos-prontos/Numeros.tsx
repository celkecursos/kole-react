import { useState } from 'react';
import { DateField, DateTimeField, TimeField, IntegerField, CurrencyField } from '../../../../src';

export default function Exemplo() {
  const [preco, setPreco] = useState<number | null>(1250.9);
  const [estoque, setEstoque] = useState<number | null>(12);
  const [data, setData] = useState('2026-07-01');
  const [hora, setHora] = useState('');
  const [agenda, setAgenda] = useState('');

  return (
    <div className="demo-grade-2">
      {/* currency and integer work with number, not text */}
      <CurrencyField label="Preço" value={preco} onChange={setPreco} tooltip={`valor: ${preco ?? 'null'}`} />
      <IntegerField label="Estoque" value={estoque} onChange={setEstoque} />
      {/* ISO dates: YYYY-MM-DD, HH:MM, YYYY-MM-DDTHH:MM */}
      <DateField label="Entrega" value={data} onChange={setData} />
      <TimeField label="Horário" value={hora} onChange={setHora} />
      <DateTimeField label="Agendamento" value={agenda} onChange={setAgenda} />
    </div>
  );
}
