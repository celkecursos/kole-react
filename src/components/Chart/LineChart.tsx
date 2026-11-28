import { Cartesiano } from './Cartesian';
import type { ChartDatum, ChartAxis, ChartXAxis, ChartBand, ChartBaseProps, ChartReference, ChartSeries } from './types';

export interface LineChartProps extends ChartBaseProps {
  /** One object per X-axis point. */
  data: ChartDatum[];
  xAxis: ChartXAxis;
  yAxis?: ChartAxis;
  series: ChartSeries[];
  /** Marks the points. Default: yes up to 60 points. */
  points?: boolean;
  /** Fills below the first series. */
  area?: boolean;
  /** Horizontal lines (e.g. monthly average). */
  references?: ChartReference[];
  /** Shaded ranges on the X axis (e.g. November and December). */
  bands?: ChartBand[];
}

/** Series along the X axis (time, category or number). `null` leaves a gap in the line. */
export function LineChart({ series, ...props }: LineChartProps) {
  return <Cartesiano {...props} series={series.map((s) => ({ ...s, type: 'line' as const, axis: undefined }))} />;
}
