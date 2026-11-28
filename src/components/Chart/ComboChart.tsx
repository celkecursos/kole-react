import { Cartesiano } from './Cartesian';
import type { ChartDatum, ChartAxis, ChartXAxis, ChartBaseProps, ChartReference, ChartSeries } from './types';

export interface ComboChartProps extends ChartBaseProps {
  data: ChartDatum[];
  xAxis: ChartXAxis;
  /** Eixo esquerdo. */
  yAxis?: ChartAxis;
  rightYAxis?: ChartAxis;
  /** Padrão: eixo esquerdo. */
  bars?: ChartSeries[];
  /** Padrão: eixo direito. */
  rows?: ChartSeries[];
  references?: ChartReference[];
  /** Marca os pontos das linhas. Padrão: sim até 60 pontos. */
  points?: boolean;
}

/**
 * Barras e linhas no mesmo eixo X, com dois eixos Y. A legenda diz o eixo de cada
 * série ("Ticket médio (R$, eixo direito)"): sem isso, o gráfico de dois eixos engana.
 */
export function ComboChart({ bars: barras = [], rows: linhas = [], rightYAxis: eixoYDireito, ...props }: ComboChartProps) {
  // sem série no eixo direito (ex.: a linha marcada com `axis: 'left'`), ele não aparece
  const usaDireito = barras.some((s) => s.axis === 'right') || linhas.some((s) => s.axis !== 'left');
  return (
    <Cartesiano
      {...props}
      rightYAxis={usaDireito ? (eixoYDireito ?? {}) : undefined}
      series={[...barras.map((s) => ({ ...s, type: 'bar' as const })), ...linhas.map((s) => ({ ...s, type: 'line' as const }))]}
    />
  );
}
