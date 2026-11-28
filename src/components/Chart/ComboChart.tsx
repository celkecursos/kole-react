import { Cartesiano } from './Cartesian';
import type { ChartDatum, ChartAxis, ChartXAxis, ChartBaseProps, ChartReference, ChartSeries } from './types';

export interface ComboChartProps extends ChartBaseProps {
  data: ChartDatum[];
  xAxis: ChartXAxis;
  /** Left axis. */
  yAxis?: ChartAxis;
  rightYAxis?: ChartAxis;
  /** Default: left axis. */
  bars?: ChartSeries[];
  /** Default: right axis. */
  rows?: ChartSeries[];
  references?: ChartReference[];
  /** Marks the line points. Default: yes up to 60 points. */
  points?: boolean;
}

/**
 * Bars and lines on the same X axis, with two Y axes. The legend states each series'
 * axis ("Ticket médio (R$, eixo direito)"): without it, a dual-axis chart misleads.
 */
export function ComboChart({ bars: barras = [], rows: linhas = [], rightYAxis: eixoYDireito, ...props }: ComboChartProps) {
  // with no series on the right axis (e.g. the line marked with `axis: 'left'`), it doesn't show
  const usaDireito = barras.some((s) => s.axis === 'right') || linhas.some((s) => s.axis !== 'left');
  return (
    <Cartesiano
      {...props}
      rightYAxis={usaDireito ? (eixoYDireito ?? {}) : undefined}
      series={[...barras.map((s) => ({ ...s, type: 'bar' as const })), ...linhas.map((s) => ({ ...s, type: 'line' as const }))]}
    />
  );
}
