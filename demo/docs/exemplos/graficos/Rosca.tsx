import { useState } from 'react';
import { DonutChart, formatCurrency, type ChartDatum } from '../../../../src';

const EXPENSES: ChartDatum[] = [
  { category: 'Moradia', value: 2840 },
  { category: 'Mercado', value: 1370 },
  { category: 'Transporte', value: 830 },
  { category: 'Saúde', value: 490 },
  { category: 'Lazer', value: 210 },
  { category: 'Educação', value: 350 },
  { category: 'Compras', value: 551 },
  { category: 'Presentes', value: 120 },
];

export default function Example() {
  const [chosen, setChosen] = useState('Clique numa fatia (ou Enter no teclado).');
  return (
    <div className="demo-pilha">
      <DonutChart
        title="Despesas por categoria"
        description="Despesas de novembro de 2026"
        data={EXPENSES}
        labelKey="categoria"
        valueKey="valor"
        format={(v) => formatCurrency(v)}
        // as menores viram "Outros"
        maxSlices={6}
        center={{ label: 'Total do mês' }}
        onSelect={(d) => setChosen(`Abrir os lançamentos de ${d.category}`)}
        animation
      />
      <small aria-live="polite">{chosen}</small>
    </div>
  );
}
