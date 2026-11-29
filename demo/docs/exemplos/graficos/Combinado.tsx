import { ComboChart, type ChartDatum } from '../../../../src';

const DATA: ChartDatum[] = [
  { month: '2026-01', orders: 410, ticket: 182 },
  { month: '2026-02', orders: 392, ticket: 188 },
  { month: '2026-03', orders: 455, ticket: 179 },
  { month: '2026-04', orders: 470, ticket: 191 },
  { month: '2026-05', orders: 448, ticket: 197 },
  { month: '2026-06', orders: 502, ticket: 203 },
];

export default function Example() {
  return (
    <ComboChart
      title="Pedidos e ticket médio"
      description="Pedidos em barras, no eixo esquerdo; ticket médio em linha, no eixo direito."
      data={DATA}
      xAxis={{ key: 'month', type: 'date', label: 'Mês' }}
      yAxis={{ label: 'Pedidos' }}
      rightYAxis={{ label: 'Ticket médio', unit: 'R$' }}
      bars={[{ key: 'orders', label: 'Pedidos' }]}
      rows={[{ key: 'ticket', label: 'Ticket médio', color: 'var(--chart-2)' }]}
    />
  );
}
