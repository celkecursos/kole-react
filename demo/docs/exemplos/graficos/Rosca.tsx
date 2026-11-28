import { useState } from 'react';
import { DonutChart, formatCurrency, type ChartDatum } from '../../../../src';

const DESPESAS: ChartDatum[] = [
  { categoria: 'Moradia', valor: 2840 },
  { categoria: 'Mercado', valor: 1370 },
  { categoria: 'Transporte', valor: 830 },
  { categoria: 'Saúde', valor: 490 },
  { categoria: 'Lazer', valor: 210 },
  { categoria: 'Educação', valor: 350 },
  { categoria: 'Compras', valor: 551 },
  { categoria: 'Presentes', valor: 120 },
];

export default function Exemplo() {
  const [escolhida, setEscolhida] = useState('Clique numa fatia (ou Enter no teclado).');
  return (
    <div className="demo-pilha">
      <DonutChart
        title="Despesas por categoria"
        description="Despesas de novembro de 2026"
        data={DESPESAS}
        labelKey="categoria"
        valueKey="valor"
        format={(v) => formatCurrency(v)}
        // as menores viram "Outros"
        maxSlices={6}
        center={{ label: 'Total do mês' }}
        onSelect={(d) => setEscolhida(`Abrir os lançamentos de ${d.categoria}`)}
        animation
      />
      <small aria-live="polite">{escolhida}</small>
    </div>
  );
}
