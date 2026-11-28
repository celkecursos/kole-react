import { Cartesiano } from './Cartesian';
import type { ChartDatum, ChartAxis, ChartXAxis, ChartBaseProps, ChartReference, ChartSeries } from './types';

export interface BarChartProps extends ChartBaseProps {
  data: ChartDatum[];
  xAxis: ChartXAxis;
  yAxis?: ChartAxis;
  /** Mais de uma série = barras agrupadas lado a lado. */
  series: ChartSeries[];
  /** `horizontal` serve para rankings: os rótulos longos ficam inteiros, sem girar. */
  orientation?: 'vertical' | 'horizontal';
  /** `--chart-pos` acima de zero e `--chart-neg` abaixo, com a linha do zero destacada. */
  diverging?: boolean;
  /** Valor escrito na ponta de cada barra (some se não couber). */
  labelsOnBars?: boolean;
  references?: ChartReference[];
}

/** Barras verticais ou horizontais, agrupadas ou divergentes. */
export function BarChart({ series, ...props }: BarChartProps) {
  return <Cartesiano {...props} series={series.map((s) => ({ ...s, type: 'bar' as const, axis: undefined }))} />;
}
