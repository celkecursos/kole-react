/** `null` = no data: the line gets a gap, the bar disappears, the cell stays uncolored. Never becomes zero. */
export type ChartValue = number | null;

export interface ChartSeries {
  /** Field of each item in `data`. */
  key: string;
  /** Legend and details box. */
  label: string;
  /** Default: `--chart-1`, `--chart-2`… in series order. */
  color?: string;
  /** E.g. a trend line. */
  dashed?: boolean;
  /** Only in `ComboChart`. Default: bars on the left, lines on the right. */
  axis?: 'left' | 'right';
}

export interface ChartAxis {
  /** E.g. "Vendas". */
  label?: string;
  /** E.g. "mil R$"; shows on the axis and in the details box. */
  unit?: string;
  format?: (valor: number) => string;
  min?: number;
  max?: number;
}

export interface ChartXAxis {
  key: string;
  /** `date` accepts `Date`, a timestamp or `aaaa-mm-dd` / `aaaa-mm` text. */
  type: 'category' | 'date' | 'number';
  /** Column header in the "Ver dados" table (default: Categoria, Data or Valor). */
  label?: string;
  format?: (valor: string | number | Date) => string;
}

/** Horizontal reference line (e.g. monthly average). */
export interface ChartReference {
  value: number;
  label: string;
  axis?: 'left' | 'right';
}

/** Shaded range on the X axis (e.g. November and December). `from` and `until` are X-axis values. */
export interface ChartBand {
  from: string | number;
  until: string | number;
  label?: string;
}

/** Item of `data`: one object per X-axis point. */
export type ChartDatum = Record<string, unknown>;

/** Props shared by all charts. */
export interface ChartBaseProps {
  /** Accessible name of the chart (shown above it). */
  title: string;
  /** Text summary for screen readers (e.g. "Faturamento mensal de 2025, máximo em dezembro"). */
  description?: string;
  /** Height of the chart area in px. Default `280`; the width follows the container. */
  height?: number;
  /** Default `true`. Clicking an item hides or shows the series. */
  legend?: boolean;
  loading?: boolean;
  /** With no data, shows `EmptyState` with this text. */
  emptyText?: string;
  /**
   * Animates the chart's entrance (lines draw, bars grow from zero). Only the first time it appears, not on
   * every data update, and never with "reduce motion" on in the system. Default `false`.
   */
  animation?: boolean;
  /** Default `true`. Button that switches between the chart and a `Table` with the same values. */
  viewData?: boolean;
  className?: string;
}
