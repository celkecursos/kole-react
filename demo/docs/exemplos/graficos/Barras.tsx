import { BarChart, type ChartDatum } from '../../../../src';

const DATA: ChartDatum[] = [
  { category: 'Bebidas', year2025: 82, year2026: 96 },
  { category: 'Limpeza', year2025: 64, year2026: 61 },
  { category: 'Padaria', year2025: 41, year2026: 55 },
  { category: 'Frios', year2025: 38, year2026: 44 },
];

export default function Example() {
  return (
    <BarChart
      title="Vendas por categoria"
      description="Vendas do 1º semestre de 2025 e de 2026, em mil reais."
      data={DATA}
      xAxis={{ key: 'category', type: 'category', label: 'Categoria' }}
      yAxis={{ label: 'Vendas', unit: 'mil R$' }}
      series={[
        { key: 'year2025', label: '2025' },
        { key: 'year2026', label: '2026' },
      ]}
      labelsOnBars
    />
  );
}
