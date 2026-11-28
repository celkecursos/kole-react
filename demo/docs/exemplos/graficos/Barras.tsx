import { BarChart, type ChartDatum } from '../../../../src';

const DADOS: ChartDatum[] = [
  { categoria: 'Bebidas', ano2025: 82, ano2026: 96 },
  { categoria: 'Limpeza', ano2025: 64, ano2026: 61 },
  { categoria: 'Padaria', ano2025: 41, ano2026: 55 },
  { categoria: 'Frios', ano2025: 38, ano2026: 44 },
];

export default function Exemplo() {
  return (
    <BarChart
      title="Vendas por categoria"
      description="Vendas do 1º semestre de 2025 e de 2026, em mil reais."
      data={DADOS}
      xAxis={{ key: 'categoria', type: 'category', label: 'Categoria' }}
      yAxis={{ label: 'Vendas', unit: 'mil R$' }}
      series={[
        { key: 'ano2025', label: '2025' },
        { key: 'ano2026', label: '2026' },
      ]}
      labelsOnBars
    />
  );
}
