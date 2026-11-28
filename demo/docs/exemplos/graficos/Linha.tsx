import { LineChart, type ChartDatum } from '../../../../src';

const DADOS: ChartDatum[] = [
  { mes: '2026-01', vendas: 142, meta: 150 },
  { mes: '2026-02', vendas: 138, meta: 150 },
  { mes: '2026-03', vendas: 161, meta: 155 },
  { mes: '2026-04', vendas: 172, meta: 160 },
  { mes: '2026-05', vendas: 168, meta: 165 },
  { mes: '2026-06', vendas: 184, meta: 170 },
];

export default function Exemplo() {
  return (
    <LineChart
      title="Vendas no 1º semestre"
      description="Vendas por mês, em mil reais, com a meta tracejada."
      data={DADOS}
      xAxis={{ key: 'mes', type: 'date', label: 'Mês' }}
      yAxis={{ label: 'Vendas', unit: 'mil R$' }}
      series={[
        { key: 'vendas', label: 'Vendas' },
        { key: 'meta', label: 'Meta', dashed: true },
      ]}
      area
    />
  );
}
