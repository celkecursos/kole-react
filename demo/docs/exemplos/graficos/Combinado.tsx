import { ComboChart, type ChartDatum } from '../../../../src';

const DADOS: ChartDatum[] = [
  { mes: '2026-01', pedidos: 410, ticket: 182 },
  { mes: '2026-02', pedidos: 392, ticket: 188 },
  { mes: '2026-03', pedidos: 455, ticket: 179 },
  { mes: '2026-04', pedidos: 470, ticket: 191 },
  { mes: '2026-05', pedidos: 448, ticket: 197 },
  { mes: '2026-06', pedidos: 502, ticket: 203 },
];

export default function Exemplo() {
  return (
    <ComboChart
      title="Pedidos e ticket médio"
      description="Pedidos em barras, no eixo esquerdo; ticket médio em linha, no eixo direito."
      data={DADOS}
      xAxis={{ key: 'mes', type: 'date', label: 'Mês' }}
      yAxis={{ label: 'Pedidos' }}
      rightYAxis={{ label: 'Ticket médio', unit: 'R$' }}
      bars={[{ key: 'pedidos', label: 'Pedidos' }]}
      rows={[{ key: 'ticket', label: 'Ticket médio', color: 'var(--chart-2)' }]}
    />
  );
}
