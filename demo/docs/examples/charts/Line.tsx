import { LineChart, type ChartDatum } from '../../../../src';

const DATA: ChartDatum[] = [
  { month: '2026-01', sales: 142, target: 150 },
  { month: '2026-02', sales: 138, target: 150 },
  { month: '2026-03', sales: 161, target: 155 },
  { month: '2026-04', sales: 172, target: 160 },
  { month: '2026-05', sales: 168, target: 165 },
  { month: '2026-06', sales: 184, target: 170 },
];

export default function Example() {
  return (
    <LineChart
      title="Vendas no 1º semestre"
      description="Vendas por mês, em mil reais, com a meta tracejada."
      data={DATA}
      xAxis={{ key: 'month', type: 'date', label: 'Mês' }}
      yAxis={{ label: 'Vendas', unit: 'mil R$' }}
      series={[
        { key: 'sales', label: 'Vendas' },
        { key: 'target', label: 'Meta', dashed: true },
      ]}
      area
    />
  );
}
