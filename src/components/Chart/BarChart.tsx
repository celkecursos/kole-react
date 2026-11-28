import { Cartesiano } from './Cartesian';
import type { ChartDatum, ChartAxis, ChartXAxis, ChartBaseProps, ChartReference, ChartSeries } from './types';

export interface BarChartProps extends ChartBaseProps {
  data: ChartDatum[];
  xAxis: ChartXAxis;
  yAxis?: ChartAxis;
  /** More than one series = grouped bars side by side. */
  series: ChartSeries[];
  /** `horizontal` works for rankings: long labels stay whole, without rotating. */
  orientation?: 'vertical' | 'horizontal';
  /** `--chart-pos` above zero and `--chart-neg` below, with the zero line highlighted. */
  diverging?: boolean;
  /** Value written at the tip of each bar (disappears if it doesn't fit). */
  labelsOnBars?: boolean;
  references?: ChartReference[];
}

/** Vertical or horizontal bars, grouped or diverging. */
export function BarChart({ series, ...props }: BarChartProps) {
  return <Cartesiano {...props} series={series.map((s) => ({ ...s, type: 'bar' as const, axis: undefined }))} />;
}
