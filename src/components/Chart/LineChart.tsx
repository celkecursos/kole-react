import { Cartesiano } from './Cartesian';
import type { ChartDatum, ChartAxis, ChartXAxis, ChartBand, ChartBaseProps, ChartReference, ChartSeries } from './types';

export interface LineChartProps extends ChartBaseProps {
  /** Um objeto por ponto do eixo X. */
  data: ChartDatum[];
  xAxis: ChartXAxis;
  yAxis?: ChartAxis;
  series: ChartSeries[];
  /** Marca os pontos. Padrão: sim até 60 pontos. */
  points?: boolean;
  /** Preenche abaixo da primeira série. */
  area?: boolean;
  /** Linhas horizontais (ex.: média mensal). */
  references?: ChartReference[];
  /** Intervalos sombreados no eixo X (ex.: novembro e dezembro). */
  bands?: ChartBand[];
}

/** Séries ao longo do eixo X (tempo, categoria ou número). `null` deixa uma falha na linha. */
export function LineChart({ series, ...props }: LineChartProps) {
  return <Cartesiano {...props} series={series.map((s) => ({ ...s, type: 'line' as const, axis: undefined }))} />;
}
