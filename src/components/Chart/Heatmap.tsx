import { useState, type CSSProperties, type KeyboardEvent } from 'react';
import { cx } from '../../utils/cx';
import type { Column } from '../Table/Table';
import { formatValue, textWidth } from './scales';
import { ChartFrame, useChartMessages } from './ChartFrame';
import type { ChartDatum, ChartBaseProps, ChartValue } from './types';
import './Heatmap.css';

export interface HeatmapCell {
  row: string | number;
  column: string | number;
  value: ChartValue;
}

export interface HeatmapProps extends Omit<ChartBaseProps, 'legend'> {
  /** Row labels, top to bottom (e.g. years). */
  rows: Array<string | number>;
  /** Column labels, left to right (e.g. months). */
  columns: Array<string | number>;
  values: HeatmapCell[];
  /** Default: the smallest value. */
  min?: number;
  /** Default: the largest value. */
  max?: number;
  format?: (value: number) => string;
  unit?: string;
  /** Default `true`: bar with the color scale below the grid. */
  scaleLegend?: boolean;
  /** Header of the rows column in the "Ver dados" table. Default: "Linha". */
  rowsLabel?: string;
}

const STEPS = 5;
const key = (l: string | number, c: string | number) => `${l}\u0000${c}`;

/** Grid of cells colored by the sequential scale (`--chart-seq-1` to `--chart-seq-5`). */
export function Heatmap(props: HeatmapProps) {
  const tg = useChartMessages();
  const { rows, columns, values, format, unit, rowsLabel = tg.row } = props;
  const map = new Map(values.map((v) => [key(v.row, v.column), v.value]));
  const axis = { format, unit };

  const table = () => {
    const cols: Column<ChartDatum>[] = [
      { field: '__row', label: rowsLabel },
      ...columns.map((c, i) => ({
        field: `c${i}`,
        label: String(c),
        align: 'right' as const,
        format: (v: unknown) => formatValue(typeof v === 'number' ? v : null, { format }),
      })),
    ];
    const records = rows.map((l) => {
      const r: ChartDatum = { __row: String(l) };
      columns.forEach((c, i) => (r[`c${i}`] = map.get(key(l, c)) ?? null));
      return r;
    });
    return { columns: cols, rows: records };
  };

  return (
    <ChartFrame {...props} legend={false} withoutData={!rows.length || !columns.length} table={table}>
      {(width) => <HeatGrid {...props} width={width} map={map} axis={axis} />}
    </ChartFrame>
  );
}

function HeatGrid({
  title,
  description,
  height = 280,
  rows,
  columns,
  min: minValue,
  max: maxValue,
  scaleLegend = true,
  animation,
  width,
  map,
  axis,
}: HeatmapProps & { width: number; map: Map<string, ChartValue>; axis: { format?: (v: number) => string; unit?: string } }) {
  const tg = useChartMessages();
  const [active, setActive] = useState<[number, number] | null>(null);
  const numbers = [...map.values()].filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
  const min = minValue ?? (numbers.length ? Math.min(...numbers) : 0);
  const max = maxValue ?? (numbers.length ? Math.max(...numbers) : 1);
  const hasGap = rows.some((l) => columns.some((c) => {
    const v = map.get(key(l, c));
    return v === null || v === undefined;
  }));
  const step = (v: number) => (max === min ? STEPS : Math.min(STEPS, Math.max(1, Math.floor(((v - min) / (max - min)) * STEPS) + 1)));
  const valueAt = (i: number, j: number): ChartValue => map.get(key(rows[i], columns[j])) ?? null;
  const detail = active ? `${rows[active[0]]} · ${columns[active[1]]}: ${formatValue(valueAt(active[0], active[1]), axis)}` : '';

  const onKeyDown = (e: KeyboardEvent) => {
    const [i, j] = active ?? [0, 0];
    const move: Record<string, [number, number]> = {
      ArrowUp: [i - 1, j],
      ArrowDown: [i + 1, j],
      ArrowLeft: [i, j - 1],
      ArrowRight: [i, j + 1],
      Home: [i, 0],
      End: [i, columns.length - 1],
    };
    if (e.key === 'Escape') return setActive(null);
    const target = move[e.key];
    if (!target) return;
    e.preventDefault();
    setActive([Math.min(rows.length - 1, Math.max(0, target[0])), Math.min(columns.length - 1, Math.max(0, target[1]))]);
  };

  // column labels that don't fit: one every N, without overlapping
  const labelsWidth = Math.max(...rows.map((l) => textWidth(String(l)))) + 8;
  const columnWidth = (width - labelsWidth) / Math.max(1, columns.length);
  const widestColumn = Math.max(...columns.map((c) => textWidth(String(c))));
  const everyN = Math.max(1, Math.ceil((widestColumn + 4) / Math.max(1, columnWidth)));

  const style = { '--mapa-colunas': columns.length, maxHeight: `${height}px` } as CSSProperties;

  return (
    <div className="kl-chart-map">
      <div
        className="kl-chart-map-scroll"
        style={style}
        role="img"
        aria-label={description ? `${title}. ${description}` : title}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onFocus={() => !active && setActive([0, 0])}
        onBlur={() => setActive(null)}
        onPointerLeave={() => setActive(null)}
      >
        <div className="kl-chart-map-grid" aria-hidden="true">
          <div className="kl-chart-map-corner" />
          {columns.map((c, j) => (
            <div key={`c${c}`} className="kl-chart-map-col">
              {j % everyN === 0 ? c : ''}
            </div>
          ))}
          {rows.map((l, i) => (
            <div key={`l${l}`} className="kl-chart-map-row">
              <div className="kl-chart-map-label">{l}</div>
              {columns.map((c, j) => {
                const v = valueAt(i, j);
                const sem = v === null;
                return (
                  <div
                    key={`${l}-${c}`}
                    className={cx('kl-chart-map-cell', sem && 'is-no-data', active?.[0] === i && active?.[1] === j && 'is-active')}
                    style={{
                      ...(sem ? undefined : { background: `var(--chart-seq-${step(v)})` }),
                      // on the animated entrance, rows appear from top to bottom
                      ...(animation ? { animationDelay: `${Math.min(i * 25, 450)}ms` } : undefined),
                    }}
                    onPointerEnter={() => setActive([i, j])}
                    onPointerDown={() => setActive([i, j])}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="kl-chart-map-footer">
        <span className="kl-chart-map-detail" aria-live="polite">
          {detail}
        </span>
        {scaleLegend && (
          <span className="kl-chart-map-scale">
            <span>{formatValue(min, axis)}</span>
            <span className="kl-chart-map-colors" aria-hidden="true">
              {Array.from({ length: STEPS }, (_, k) => (
                <span key={k} style={{ background: `var(--chart-seq-${k + 1})` }} />
              ))}
            </span>
            <span>{formatValue(max, axis)}</span>
            {hasGap && (
              <span className="kl-chart-map-error">
                <span className="kl-chart-map-cell is-no-data" aria-hidden="true" />
                {tg.noValue}
              </span>
            )}
          </span>
        )}
      </div>
    </div>
  );
}
