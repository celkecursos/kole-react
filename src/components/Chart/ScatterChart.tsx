import { useState, type PointerEvent, type ReactNode } from 'react';
import type { Column } from '../Table/Table';
import { axisDomain, linearScale, formatStep, formatValue, textWidth, readNumber, linearRegression } from './scales';
import { DetailsBox, ChartFrame, detailText, useActiveDot, useHiddenSeries, useChartMessages, type LegendItem, type DetailRow } from './ChartFrame';
import type { ChartDatum, ChartAxis, ChartBaseProps } from './types';
import './ScatterChart.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { numberFormat, interpolate } from '../../i18n/languages';

export interface ScatterChartProps extends ChartBaseProps {
  /** Each item is a point. */
  data: ChartDatum[];
  /** Horizontal axis (numeric). */
  xAxis?: ChartAxis;
  yAxis?: ChartAxis;
  xKey: string;
  yKey: string;
  /** Field shown as the title of the details box (e.g. the year). */
  labelKey?: string;
  /** Boolean field: points highlighted with `--chart-2`. */
  accentKey?: string;
  /** Draws the least-squares line and shows `r`, `r²` and `n` in the corner. */
  regression?: boolean;
  /** Text below the chart (e.g. a p-value computed by the app). */
  rating?: ReactNode;
  pointsLabel?: string;
  accentLabel?: string;
  regressionLabel?: string;
}


/** "Vendas (mil R$)" · "Vendas" · "mil R$". */
function axisTitle(axis?: ChartAxis): string {
  if (!axis) return '';
  if (axis.label && axis.unit) return `${axis.label} (${axis.unit})`;
  return axis.label ?? axis.unit ?? '';
}

interface Dot {
  index: number;
  x: number;
  y: number;
  featured: boolean;
  label: string;
}

/** Two measures crossed, one point per item, with an optional regression line. */
export function ScatterChart(props: ScatterChartProps) {
  const { data, xKey, yKey, labelKey, accentKey, regression, xAxis, yAxis } = props;
  const tg = useChartMessages();
  const txt = useMessages();
  const { pointsLabel: pointsLabel = tg.points, accentLabel: accentLabel = tg.highlight, regressionLabel: regressionLabel = tg.trend } = props;
  const [hiddenSeries, toggle] = useHiddenSeries();

  const items: LegendItem[] = [
    { key: 'pontos', label: pointsLabel, color: 'var(--chart-1)', shape: 'point', visible: !hiddenSeries.has('pontos') },
    ...(accentKey ? [{ key: 'destaque', label: accentLabel, color: 'var(--chart-2)', shape: 'point' as const, visible: !hiddenSeries.has('destaque') }] : []),
    ...(regression ? [{ key: 'regressao', label: regressionLabel, color: 'var(--chart-text)', shape: 'line' as const, dashed: true, visible: !hiddenSeries.has('regressao') }] : []),
  ];

  const table = () => {
    const columns: Column<ChartDatum>[] = [
      ...(labelKey ? [{ field: labelKey, label: tg.point }] : []),
      { field: xKey, label: axisTitle(xAxis) || xKey, align: 'right', format: (v) => formatValue(readNumber(v), { ...xAxis, unit: undefined }) },
      { field: yKey, label: axisTitle(yAxis) || yKey, align: 'right', format: (v) => formatValue(readNumber(v), { ...yAxis, unit: undefined }) },
      ...(accentKey ? [{ field: accentKey, label: accentLabel, format: (v: unknown) => (v ? txt.common.yes : txt.common.no) }] : []),
    ];
    return { columns, rows: data };
  };

  return (
    <ChartFrame {...props} withoutData={data.length === 0} legendItems={items} onSeriesToggle={(c) => toggle(c, items.length)} table={table}>
      {(width) => <ScatterPlot {...props} width={width} hiddenSeries={hiddenSeries} />}
    </ChartFrame>
  );
}

function ScatterPlot({
  title,
  description,
  height: height = 280,
  data,
  xAxis,
  yAxis,
  xKey,
  yKey,
  labelKey,
  accentKey,
  regression,
  animation,
  width,
  hiddenSeries,
}: ScatterChartProps & { width: number; hiddenSeries: ReadonlySet<string> }) {
  const language = useLanguage();
  const tgp = useChartMessages();
  const all: Dot[] = [];
  data.forEach((d, index) => {
    const x = readNumber(d[xKey]);
    const y = readNumber(d[yKey]);
    if (x === null || y === null) return;
    all.push({ index, x, y, featured: !!(accentKey && d[accentKey]), label: labelKey ? String(d[labelKey] ?? '') : interpolate(tgp.pointN, { n: index + 1 }) });
  });
  // the keyboard walks from left to right
  all.sort((a, b) => a.x - b.x || a.y - b.y);
  const visible = all.filter((p) => !hiddenSeries.has(p.featured ? 'destaque' : 'pontos'));
  const { active, setActive, onKeyDown } = useActiveDot(visible.length);
  const [focused, setFocused] = useState(false);
  const fitLine = regression ? linearRegression(all) : null;

  const xTitle = axisTitle(xAxis);
  const yTitle = axisTitle(yAxis);
  const top = yTitle ? 24 : 10;
  const down = xTitle ? 42 : 26;
  const y0 = top;
  const y1 = height - down;
  const domY = axisDomain(
    all.map((p) => p.y),
    yAxis,
    Math.max(2, Math.round((y1 - y0) / 50)),
    false,
  );
  const yLabels = domY.steps.map((p) => formatStep(p, yAxis));
  const x0 = Math.max(28, Math.max(...yLabels.map((r) => textWidth(r))) + 12);
  const x1 = width - 12;
  const domX = axisDomain(
    all.map((p) => p.x),
    xAxis,
    Math.max(2, Math.floor((x1 - x0) / 80)),
    false,
  );
  const xScale = linearScale(domX, x0, x1);
  const yScale = linearScale(domY, y1, y0);

  const detail = (p: Dot): DetailRow[] => [
    { key: 'x', label: xAxis?.label ?? xKey, color: p.featured ? 'var(--chart-2)' : 'var(--chart-1)', shape: 'point', value: formatValue(p.x, xAxis) },
    { key: 'y', label: yAxis?.label ?? yKey, color: p.featured ? 'var(--chart-2)' : 'var(--chart-1)', shape: 'point', value: formatValue(p.y, yAxis) },
  ];

  const nearest = (e: PointerEvent<HTMLDivElement>): number | null => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    let best: number | null = null;
    let dist = 32 * 32;
    visible.forEach((p, i) => {
      const d = (xScale(p.x) - px) ** 2 + (yScale(p.y) - py) ** 2;
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    return best;
  };

  // line clipped to the chart rectangle
  let segment: [number, number, number, number] | null = null;
  if (fitLine && !hiddenSeries.has('regressao')) {
    const yDe = (x: number) => fitLine.slope * x + fitLine.intercept;
    const xDe = (y: number) => (y - fitLine.intercept) / fitLine.slope;
    let xa = domX.from;
    let xb = domX.until;
    if (fitLine.slope !== 0) {
      const xMin = xDe(domY.from);
      const xMax = xDe(domY.until);
      xa = Math.max(xa, Math.min(xMin, xMax));
      xb = Math.min(xb, Math.max(xMin, xMax));
    }
    if (xb > xa) segment = [xScale(xa), yScale(yDe(xa)), xScale(xb), yScale(yDe(xb))];
  }
  const twoDecimals = (v: number) => numberFormat(language, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);
  const stats = fitLine ? `r = ${twoDecimals(fitLine.r)} · r² = ${twoDecimals(fitLine.r2)} · n = ${fitLine.n}` : '';
  const p = active === null ? null : visible[active];

  return (
    <>
      <div
        className="kl-chart-plot"
        role="img"
        aria-label={[title, description, stats].filter(Boolean).join('. ')}
        tabIndex={0}
        onPointerMove={(e) => setActive(nearest(e))}
        onPointerDown={(e) => setActive(nearest(e))}
        onPointerLeave={() => !focused && setActive(null)}
        onKeyDown={onKeyDown}
        onFocus={() => {
          setFocused(true);
          if (active === null && visible.length) setActive(0);
        }}
        onBlur={() => {
          setFocused(false);
          setActive(null);
        }}
      >
        <svg className="kl-chart-svg" width={width} height={height} aria-hidden="true">
          {domY.steps.map((v, i) => (
            <g key={`y${v}`}>
              <line className="kl-chart-grid" x1={x0} x2={x1} y1={yScale(v)} y2={yScale(v)} />
              <text className="kl-chart-text" x={x0 - 6} y={yScale(v) + 4} textAnchor="end">
                {yLabels[i]}
              </text>
            </g>
          ))}
          {domX.steps.map((v, i) => {
            const textValue = formatStep(v, xAxis);
            return (
              <g key={`x${v}`}>
                <line className="kl-chart-grid" x1={xScale(v)} x2={xScale(v)} y1={y0} y2={y1} />
                <text className="kl-chart-text" x={xScale(v)} y={y1 + 17} textAnchor={i === domX.steps.length - 1 ? 'end' : 'middle'}>
                  {textValue}
                </text>
              </g>
            );
          })}
          <line className="kl-chart-axis" x1={x0} x2={x1} y1={y1} y2={y1} />
          <line className="kl-chart-axis" x1={x0} x2={x0} y1={y0} y2={y1} />
          {domY.from < 0 && domY.until > 0 && <line className="kl-chart-zero" x1={x0} x2={x1} y1={yScale(0)} y2={yScale(0)} />}
          {yTitle && (
            <text className="kl-chart-text kl-chart-text--axis" x={0} y={12}>
              {yTitle}
            </text>
          )}
          {xTitle && (
            <text className="kl-chart-text kl-chart-text--axis" x={x1} y={height - 4} textAnchor="end">
              {xTitle}
            </text>
          )}
          {segment && <line className="kl-chart-ref kl-chart-regression kl-chart-after" x1={segment[0]} y1={segment[1]} x2={segment[2]} y2={segment[3]} />}
          {visible.map((v, i) => (
            <circle
              key={v.index}
              className="kl-chart-dot kl-chart-dot-scatter"
              // on the animated entrance, points appear from left to right
              style={animation ? { animationDelay: `${Math.round((i / Math.max(1, visible.length - 1)) * 350)}ms` } : undefined}
              cx={xScale(v.x)}
              cy={yScale(v.y)}
              r={i === active ? 6 : v.featured ? 5 : 4.5}
              fill={v.featured ? 'var(--chart-2)' : 'var(--chart-1)'}
            />
          ))}
          {stats && !hiddenSeries.has('regressao') && (
            <text className="kl-chart-stats kl-chart-after" x={x1 - 4} y={y0 + 14} textAnchor="end">
              {stats}
            </text>
          )}
        </svg>
        {p && <DetailsBox x={xScale(p.x)} y={Math.max(4, Math.min(height - 80, yScale(p.y) - 30))} width={width} title={p.label} rows={detail(p)} />}
      </div>
      <div className="kl-sr" aria-live="polite">
        {p ? detailText(p.label, detail(p)) : ''}
      </div>
    </>
  );
}
