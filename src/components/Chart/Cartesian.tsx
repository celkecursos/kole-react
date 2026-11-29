import { useState, type PointerEvent, type ReactNode } from 'react';
import type { Column } from '../Table/Table';
import {
  axisDomain,
  roundDomain,
  bandScale,
  linearScale,
  formatStep,
  formatValue,
  textWidth,
  readNumber,
  xPosition,
  everyNthLabel,
  xAxisLabels,
  fittingLabels,
  type LinearScale,
} from './scales';
import {
  DetailsBox,
  ChartFrame,
  seriesColor,
  detailText,
  useActiveDot,
  useReveal,
  useHiddenSeries,
  type LegendItem,
  type DetailRow,
  useChartMessages,
} from './ChartFrame';
import type {
  ChartDatum,
  ChartAxis,
  ChartXAxis,
  ChartBand,
  ChartBaseProps,
  ChartReference,
  ChartSeries,
  ChartValue,
} from './types';
import { useLanguage } from '../../i18n/context';
import { numberFormat, interpolate } from '../../i18n/languages';

export interface CartesianSeries extends ChartSeries {
  type: 'line' | 'bar';
}

export interface CartesianProps extends ChartBaseProps {
  data: ChartDatum[];
  xAxis: ChartXAxis;
  yAxis?: ChartAxis;
  rightYAxis?: ChartAxis;
  series: CartesianSeries[];
  orientation?: 'vertical' | 'horizontal';
  points?: boolean;
  area?: boolean;
  references?: ChartReference[];
  bands?: ChartBand[];
  diverging?: boolean;
  labelsOnBars?: boolean;
}

type Side = 'left' | 'right';


/** "Vendas (mil R$)" · "Vendas" · "mil R$". */
function axisTitle(axis?: ChartAxis): string {
  if (!axis) return '';
  if (axis.label && axis.unit) return `${axis.label} (${axis.unit})`;
  return axis.label ?? axis.unit ?? '';
}

/** SVG path with gaps at `null`s: each continuous stretch starts with an `M`. */
function pathData(points: Array<[number, number] | null>): string {
  let d = '';
  let next = true;
  for (const p of points) {
    if (!p) {
      next = true;
      continue;
    }
    d += `${next ? 'M' : 'L'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
    next = false;
  }
  return d;
}

/** Continuous stretches (no `null`), for the area and for isolated points. */
function segments(points: Array<[number, number] | null>): Array<Array<[number, number]>> {
  const list: Array<Array<[number, number]>> = [];
  let current: Array<[number, number]> = [];
  for (const p of points) {
    if (p) current.push(p);
    else if (current.length) {
      list.push(current);
      current = [];
    }
  }
  if (current.length) list.push(current);
  return list;
}

/**
 * Category label in up to two lines of at most `max` px, breaking at
 * words. Only truncates (with "…") what doesn't fit even in two lines.
 */
function wrapLabel(text: string, max: number): string[] {
  if (textWidth(text) <= max) return [text];
  const fits = Math.max(2, Math.floor(max / textWidth('m')));
  const words = text.split(' ');
  let first = '';
  while (words.length && textWidth(first ? `${first} ${words[0]}` : words[0]) <= max) {
    first = first ? `${first} ${words.shift()}` : (words.shift() ?? '');
  }
  if (!first) {
    const word = words.shift() ?? '';
    first = word.length > fits ? `${word.slice(0, fits - 1)}…` : word;
  }
  const rest = words.join(' ');
  if (!rest) return [first];
  return [first, rest.length > fits ? `${rest.slice(0, fits - 1)}…` : rest];
}

/** X-axis text that doesn't leave the SVG at the ends. */
function edgeAnchor(x: number, text: string, width: number): 'start' | 'middle' | 'end' {
  const half = textWidth(text) / 2;
  if (x - half < 0) return 'start';
  if (x + half > width) return 'end';
  return 'middle';
}

/**
 * Shared engine of `LineChart`, `BarChart` and `ComboChart`: X axis by
 * category (bands), date or number, one or two Y axes, grouped bars and lines.
 */
export function Cartesian(props: CartesianProps) {
  const { data, xAxis, yAxis, rightYAxis, series } = props;
  const tg = useChartMessages();
  const [hiddenSeries, toggle] = useHiddenSeries();
  const hasRight = !!rightYAxis;
  const sideOf = (s: CartesianSeries): Side => (!hasRight ? 'left' : (s.axis ?? (s.type === 'bar' ? 'left' : 'right')));
  const axisOf = (side: Side) => (side === 'right' ? rightYAxis : yAxis);
  const { complete } = xAxisLabels(
    data.map((d) => d[xAxis.key]),
    xAxis,
  );

  const legendItems: LegendItem[] = series.map((s, i) => {
    const side = sideOf(s);
    const unit = axisOf(side)?.unit;
    const suffix = hasRight ? ` (${unit ? `${unit}, ` : ''}${interpolate(tg.axis, { side: side === 'right' ? tg.rightAxis : tg.leftAxis })})` : '';
    return {
      key: s.key,
      label: s.label + suffix,
      color: props.diverging && s.type === 'bar' ? 'var(--chart-pos)' : seriesColor(i, s.color),
      shape: s.type === 'bar' ? 'bar' : 'line',
      dashed: s.dashed,
      visible: !hiddenSeries.has(s.key),
    };
  });

  const table = () => {
    const columns: Column<ChartDatum>[] = [
      { field: '__x', label: xAxis.label ?? (xAxis.type === 'category' ? tg.category : xAxis.type === 'date' ? tg.date : tg.value) },
      ...series.map((s) => {
        const axis = axisOf(sideOf(s));
        return {
          field: s.key,
          label: axis?.unit ? `${s.label} (${axis.unit})` : s.label,
          align: 'right' as const,
          format: (v: unknown) => formatValue(readNumber(v), { ...axis, unit: undefined }),
        };
      }),
    ];
    return { columns, rows: data.map((d, i) => ({ ...d, __x: complete[i] })) };
  };

  return (
    <ChartFrame
      {...props}
      withoutData={data.length === 0 || series.length === 0}
      legendItems={legendItems}
      onSeriesToggle={(key) => toggle(key, series.length)}
      table={table}
    >
      {(width) => <Plot {...props} width={width} hiddenSeries={hiddenSeries} sideOf={sideOf} complete={complete} />}
    </ChartFrame>
  );
}

interface PlotProps extends CartesianProps {
  width: number;
  hiddenSeries: ReadonlySet<string>;
  sideOf: (s: CartesianSeries) => Side;
  complete: string[];
}

function Plot({
  title,
  description,
  height: requestedHeight = 280,
  data,
  xAxis,
  yAxis,
  rightYAxis,
  series,
  orientation: orientation = 'vertical',
  points,
  area,
  references: references = [],
  bands: bands = [],
  diverging,
  labelsOnBars,
  animation,
  width,
  hiddenSeries,
  sideOf,
  complete,
}: PlotProps) {
  const language = useLanguage();
  const n = data.length;
  const { active, setActive, onKeyDown } = useActiveDot(n);
  const [focused, setFocused] = useState(false);
  const horizontal = orientation === 'horizontal';
  const colorIndex = new Map(series.map((s, i) => [s.key, i]));
  const visible = series.filter((s) => !hiddenSeries.has(s.key));
  const bars = visible.filter((s) => s.type === 'bar');
  const rows = visible.filter((s) => s.type === 'line');
  const usesBand = horizontal || series.some((s) => s.type === 'bar') || xAxis.type === 'category';
  const axisOf = (side: Side) => (side === 'right' ? rightYAxis : yAxis);
  const value = (s: ChartSeries, i: number): ChartValue => readNumber(data[i][s.key]);
  const colorOf = (s: CartesianSeries, v?: ChartValue) =>
    diverging && s.type === 'bar' ? (v !== null && v !== undefined && v < 0 ? 'var(--chart-neg)' : 'var(--chart-pos)') : seriesColor(colorIndex.get(s.key) ?? 0, s.color);
  const { short } = xAxisLabels(
    data.map((d) => d[xAxis.key]),
    xAxis,
  );

  // ---- value axis domains ----
  const valuesOf = (side: Side) => {
    const v: number[] = [];
    for (const s of visible) {
      if (sideOf(s) !== side) continue;
      for (let i = 0; i < n; i++) {
        const x = value(s, i);
        if (x !== null) v.push(x);
      }
    }
    for (const r of references) if ((r.axis ?? 'left') === side) v.push(r.value);
    return v;
  };
  const firstRow = rows[0];
  const withZero = (side: Side) => bars.some((s) => sideOf(s) === side) || (!!area && !!firstRow && sideOf(firstRow) === side);

  const leftTitle = axisTitle(yAxis);
  const rightTitle = axisTitle(rightYAxis);
  const top = leftTitle || rightTitle ? 24 : 10;
  // categories on the X axis: a name that doesn't fit on one line wraps to two, instead of
  // disappearing (skipping names hides which category each bar is); dates and numbers skip
  const estimatedStep = (width - 90) / Math.max(1, n);
  const wrapped =
    !horizontal && xAxis.type === 'category' && short.some((c) => textWidth(c) > estimatedStep - 6)
      ? short.map((c) => wrapLabel(c, estimatedStep - 6))
      : null;
  // below ~3 letters per band, not even abbreviated is readable: then skip names, as with dates
  const wrapFits = !!wrapped && estimatedStep >= textWidth('mmm') + 6;
  const down = wrapFits ? 40 : 26;
  // ranking: a long label wraps to two lines, and the band grows to fit
  const labelLimit = width * 0.5 - 12;
  const catLabels = horizontal ? short.map((c) => wrapLabel(c, labelLimit)) : [];
  const didWrap = catLabels.some((r) => r.length > 1);
  const height = horizontal ? Math.max(requestedHeight, n * (didWrap ? 36 : 24) + top + down) : requestedHeight;
  const yTarget = Math.max(2, Math.round((height - top - down) / 50));

  let x0: number;
  let x1: number;
  const y0 = top;
  const y1 = height - down;
  let leftScale: LinearScale;
  let rightScale: LinearScale | null = null;
  const leftLabel: string[] = [];

  if (horizontal) {
    const widestCategory = Math.max(0, ...catLabels.flat().map((c) => textWidth(c)));
    x0 = Math.min(widestCategory + 12, width * 0.5);
    const values = valuesOf('left');
    const maxValue = labelsOnBars ? Math.max(0, ...values.map((v) => textWidth(formatValue(v, { ...yAxis, unit: undefined })))) + 8 : 0;
    x1 = width - Math.max(14, maxValue);
    // fewer steps when the labels (e.g. "R$ 40.000") don't fit between them
    let target = Math.max(2, Math.floor((x1 - x0) / 60));
    let dom = axisDomain(values, yAxis, target, true);
    const wide = (d: typeof dom) => Math.max(...d.steps.map((p) => textWidth(formatStep(p, yAxis))));
    while (target > 2 && (x1 - x0) / Math.max(1, dom.steps.length - 1) < wide(dom) + 16) dom = axisDomain(values, yAxis, --target, true);
    leftScale = linearScale(dom, x0, x1);
  } else {
    const domE = axisDomain(valuesOf('left'), yAxis, yTarget, withZero('left'));
    domE.steps.forEach((p) => leftLabel.push(formatStep(p, yAxis)));
    x0 = Math.max(28, Math.max(...leftLabel.map((r) => textWidth(r))) + 12);
    if (rightYAxis) {
      const domD = axisDomain(valuesOf('right'), rightYAxis, yTarget, withZero('right'));
      const largest = Math.max(...domD.steps.map((p) => textWidth(formatStep(p, rightYAxis))));
      x1 = width - Math.max(28, largest + 12);
      rightScale = linearScale(domD, y1, y0);
    } else {
      x1 = width - 12;
    }
    leftScale = linearScale(domE, y1, y0);
  }
  const scaleOf = (side: Side) => (side === 'right' && rightScale ? rightScale : leftScale);
  /** Value 0 clamped to the domain: base of bars and area. */
  const base = (esc: LinearScale) => esc(Math.min(esc.until, Math.max(esc.from, 0)));

  // ---- category axis (X when vertical, Y when horizontal) ----
  const band = horizontal ? bandScale(n, y0, y1, 0.25) : bandScale(n, x0, x1, bars.length ? 0.2 : 0);
  const linearXs = !usesBand ? data.map((d) => xPosition(d[xAxis.key], xAxis.type)) : [];
  const validXs = linearXs.filter((v): v is number => v !== null);
  const xScale = !usesBand && validXs.length ? linearScale({ from: Math.min(...validXs), until: Math.max(...validXs), steps: [] }, x0, x1) : null;
  const posX = (i: number): number | null => {
    if (usesBand) return band.center(i);
    const v = linearXs[i];
    return v === null || !xScale ? null : xScale.from === xScale.until ? (x0 + x1) / 2 : xScale(v);
  };

  const xTicks: Array<{ x: number; text: string; rows?: string[] }> = [];
  if (!horizontal) {
    if (wrapFits && wrapped) {
      wrapped.forEach((l, i) => xTicks.push({ x: band.center(i), text: short[i], rows: l }));
    } else if (usesBand) {
      for (const i of everyNthLabel(band.step, short)) xTicks.push({ x: band.center(i), text: short[i] });
    } else if (xAxis.type === 'number' && xScale && !xAxis.format) {
      const steps = roundDomain(xScale.from, xScale.until, Math.max(2, Math.floor((x1 - x0) / 80))).steps.filter((p) => p >= xScale.from && p <= xScale.until);
      for (const p of steps) xTicks.push({ x: xScale(p), text: numberFormat(language, { maximumFractionDigits: 2 }).format(p) });
    } else {
      const pos = data.map((_, i) => posX(i) ?? -Infinity);
      for (const i of fittingLabels(pos, short)) xTicks.push({ x: pos[i], text: short[i] });
    }
  }

  // ---- shaded bands on the X axis ----
  const indexByValue = (v: string | number) => data.findIndex((d) => String(d[xAxis.key]) === String(v));
  const bandsRect = horizontal
    ? []
    : bands.flatMap((f) => {
        let a: number | null;
        let b: number | null;
        if (usesBand) {
          const i = indexByValue(f.from);
          const j = indexByValue(f.until);
          if (i < 0 || j < 0) return [];
          a = band.center(Math.min(i, j)) - band.step / 2;
          b = band.center(Math.max(i, j)) + band.step / 2;
        } else {
          const pa = xPosition(f.from, xAxis.type);
          const pb = xPosition(f.until, xAxis.type);
          if (pa === null || pb === null || !xScale) return [];
          a = Math.max(x0, Math.min(xScale(pa), xScale(pb)));
          b = Math.min(x1, Math.max(xScale(pa), xScale(pb)));
          if (b <= a) return [];
        }
        return [{ x: a, w: b - a, rotulo: f.label }];
      });

  // ---- details box ----
  const detailRows = (i: number): DetailRow[] =>
    visible.map((s) => {
      const v = value(s, i);
      return { key: s.key, label: s.label, color: colorOf(s, v), shape: s.type === 'bar' ? 'bar' : 'line', value: formatValue(v, axisOf(sideOf(s))) };
    });

  const indexAtPointer = (e: PointerEvent<HTMLDivElement>): number | null => {
    if (!n) return null;
    const r = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    if (horizontal) return py < y0 || py > y1 ? null : band.index(py);
    if (px < x0 - 4 || px > x1 + 4) return null;
    if (usesBand) return band.index(px);
    let best = -1;
    let dist = Infinity;
    for (let i = 0; i < n; i++) {
      const x = posX(i);
      if (x === null) continue;
      const d = Math.abs(x - px);
      if (d < dist) {
        dist = d;
        best = i;
      }
    }
    return best < 0 ? null : best;
  };

  // horizontal value axis: on narrow screens, only the labels that fit (the grid stays whole)
  const visibleSteps = new Set(
    horizontal
      ? fittingLabels(
          leftScale.steps.map((p) => leftScale(p)),
          leftScale.steps.map((p) => formatStep(p, yAxis)),
        )
      : [],
  );
  const markPoints = points ?? n <= 60;
  const name = description ? `${title}. ${description}` : title;
  const shapes: ReactNode[] = [];
  // lines, areas and points: revealed together by the clip on the animated entrance
  const strokes: ReactNode[] = [];
  const { clip, definition } = useReveal(animation, width, height);

  // barras
  if (bars.length) {
    const k = bars.length;
    const every = band.width / k;
    const slack = k > 1 ? Math.min(2, every * 0.15) : 0;
    bars.forEach((s, j) => {
      const esc = scaleOf(sideOf(s));
      const b0 = base(esc);
      for (let i = 0; i < n; i++) {
        const v = value(s, i);
        if (v === null) continue;
        const pv = esc(v);
        const end = Math.min(b0, pv);
        const size = Math.abs(pv - b0);
        const start = band.start(i) + j * every + slack / 2;
        const strokeWidth = Math.max(1, every - slack);
        const color = colorOf(s, v);
        shapes.push(
          horizontal ? (
            <rect key={`b${s.key}${i}`} className={v < 0 ? 'kl-chart-bar is-neg' : 'kl-chart-bar'} x={Math.min(b0, pv)} y={start} width={size} height={strokeWidth} rx={1.5} fill={color} />
          ) : (
            <rect key={`b${s.key}${i}`} className={v < 0 ? 'kl-chart-bar is-neg' : 'kl-chart-bar'} x={start} y={end} width={strokeWidth} height={size} rx={1.5} fill={color} />
          ),
        );
        if (labelsOnBars) {
          const textValue = formatValue(v, { ...axisOf(sideOf(s)), unit: undefined });
          if (horizontal) {
            shapes.push(
              <text key={`r${s.key}${i}`} className="kl-chart-text kl-chart-after" x={v < 0 ? pv - 4 : pv + 4} y={start + strokeWidth / 2 + 4} textAnchor={v < 0 ? 'end' : 'start'}>
                {textValue}
              </text>,
            );
          } else if (textWidth(textValue) <= every + 6) {
            shapes.push(
              <text key={`r${s.key}${i}`} className="kl-chart-text kl-chart-after" x={start + strokeWidth / 2} y={v < 0 ? pv + 14 : pv - 4} textAnchor="middle">
                {textValue}
              </text>,
            );
          }
        }
      }
    });
  }

  // lines (with an area below the first one, and points)
  rows.forEach((s) => {
    const esc = scaleOf(sideOf(s));
    const color = colorOf(s);
    const pts = data.map((_, i): [number, number] | null => {
      const v = value(s, i);
      const x = posX(i);
      return v === null || x === null ? null : [x, esc(v)];
    });
    if (area && s === firstRow) {
      const b0 = base(esc);
      segments(pts).forEach((t, k) => {
        if (t.length < 2) return;
        const d = `${pathData(t)}L${t[t.length - 1][0].toFixed(1)} ${b0.toFixed(1)}L${t[0][0].toFixed(1)} ${b0.toFixed(1)}Z`;
        strokes.push(<path key={`a${s.key}${k}`} className="kl-chart-area-series" d={d} fill={color} />);
      });
    }
    strokes.push(
      <path key={`l${s.key}`} className="kl-chart-row" d={pathData(pts)} stroke={color} strokeDasharray={s.dashed ? '6 4' : undefined} />,
    );
    // a point without neighbors (between two `null`s) doesn't become a stroke: always marked
    segments(pts).forEach((t, k) => {
      if (markPoints || t.length === 1)
        t.forEach(([x, y], m) => strokes.push(<circle key={`p${s.key}${k}-${m}`} className="kl-chart-dot" cx={x} cy={y} r={3} fill={color} />));
    });
  });

  const activeX = active === null ? null : horizontal ? null : posX(active);

  return (
    <>
    <div
      className="kl-chart-plot"
      role="img"
      aria-label={name}
      tabIndex={0}
      onPointerMove={(e) => setActive(indexAtPointer(e))}
      onPointerDown={(e) => setActive(indexAtPointer(e))}
      onPointerLeave={() => !focused && setActive(null)}
      onKeyDown={onKeyDown}
      onFocus={() => {
        setFocused(true);
        if (active === null) setActive(0);
      }}
      onBlur={() => {
        setFocused(false);
        setActive(null);
      }}
    >
      <svg className={horizontal ? 'kl-chart-svg kl-chart-svg--horizontal' : 'kl-chart-svg'} width={width} height={height} aria-hidden="true">
        {definition}
        {bandsRect.map((f, i) => (
          <g key={`f${i}`}>
            <rect className="kl-chart-band" x={f.x} y={y0} width={f.w} height={y1 - y0} />
            {f.rotulo && (
              <text className="kl-chart-text kl-chart-text--background" x={f.x + 4} y={y0 + 13}>
                {f.rotulo}
              </text>
            )}
          </g>
        ))}

        {/* highlight of the active category, behind the data */}
        {active !== null && usesBand && (
          horizontal ? (
            <rect className="kl-chart-crosshair-band" x={x0} y={band.center(active) - band.step / 2} width={x1 - x0} height={band.step} />
          ) : (
            <rect className="kl-chart-crosshair-band" x={band.center(active) - band.step / 2} y={y0} width={band.step} height={y1 - y0} />
          )
        )}

        {/* value axis grid and labels */}
        {horizontal
          ? leftScale.steps.map((p, i) => (
              <g key={`g${p}`}>
                <line className="kl-chart-grid" x1={leftScale(p)} x2={leftScale(p)} y1={y0} y2={y1} />
                {visibleSteps.has(i) && (
                  <text className="kl-chart-text" x={leftScale(p)} y={y1 + 17} textAnchor={edgeAnchor(leftScale(p), formatStep(p, yAxis), width)}>
                    {formatStep(p, yAxis)}
                  </text>
                )}
              </g>
            ))
          : leftScale.steps.map((p, i) => (
              <g key={`g${p}`}>
                <line className="kl-chart-grid" x1={x0} x2={x1} y1={leftScale(p)} y2={leftScale(p)} />
                <text className="kl-chart-text" x={x0 - 6} y={leftScale(p) + 4} textAnchor="end">
                  {leftLabel[i]}
                </text>
              </g>
            ))}
        {rightScale?.steps.map((p) => (
          <text key={`d${p}`} className="kl-chart-text" x={x1 + 6} y={rightScale(p) + 4}>
            {formatStep(p, rightYAxis)}
          </text>
        ))}
        {leftTitle && (
          <text className="kl-chart-text kl-chart-text--axis" x={0} y={12}>
            {leftTitle}
          </text>
        )}
        {rightTitle && (
          <text className="kl-chart-text kl-chart-text--axis" x={width} y={12} textAnchor="end">
            {rightTitle}
          </text>
        )}

        {/* category axis */}
        {horizontal ? (
          <>
            <line className="kl-chart-axis" x1={x0} x2={x0} y1={y0} y2={y1} />
            {catLabels.map((labelLines, i) => (
              <text key={`c${i}`} className="kl-chart-text" x={x0 - 6} y={band.center(i) + 4 - (labelLines.length - 1) * 7} textAnchor="end">
                {labelLines.map((l, k) => (
                  <tspan key={k} x={x0 - 6} dy={k === 0 ? 0 : 14}>
                    {l}
                  </tspan>
                ))}
              </text>
            ))}
          </>
        ) : (
          <>
            <line className="kl-chart-axis" x1={x0} x2={x1} y1={y1} y2={y1} />
            {xTicks.map((m, i) =>
              m.rows ? (
                <text key={`x${i}`} className="kl-chart-text" x={m.x} y={y1 + 17} textAnchor="middle">
                  {m.rows.map((l, k) => (
                    <tspan key={k} x={m.x} dy={k === 0 ? 0 : 14}>
                      {l}
                    </tspan>
                  ))}
                </text>
              ) : (
                <text key={`x${i}`} className="kl-chart-text" x={m.x} y={y1 + 17} textAnchor={edgeAnchor(m.x, m.text, width)}>
                  {m.text}
                </text>
              ),
            )}
          </>
        )}

        {/* zero line: emphasized on diverging charts and when the axis crosses zero */}
        {(diverging || (leftScale.from < 0 && leftScale.until > 0)) &&
          (horizontal ? (
            <line className="kl-chart-zero" x1={leftScale(0)} x2={leftScale(0)} y1={y0} y2={y1} />
          ) : (
            <line className="kl-chart-zero" x1={x0} x2={x1} y1={leftScale(0)} y2={leftScale(0)} />
          ))}

        {shapes}
        <g clipPath={clip}>{strokes}</g>

        {references.map((r, i) => {
          const esc = scaleOf(r.axis ?? 'left');
          const p = esc(r.value);
          return horizontal ? (
            <g key={`ref${i}`} className="kl-chart-after">
              <line className="kl-chart-ref" x1={p} x2={p} y1={y0} y2={y1} />
              <text className="kl-chart-text kl-chart-text--background" x={p + 4} y={y0 - 4}>
                {r.label}
              </text>
            </g>
          ) : (
            <g key={`ref${i}`} className="kl-chart-after">
              <line className="kl-chart-ref" x1={x0} x2={x1} y1={p} y2={p} />
              <text className="kl-chart-text kl-chart-text--background" x={x1 - 4} y={p - 5} textAnchor="end">
                {r.label}
              </text>
            </g>
          );
        })}

        {activeX !== null && !usesBand && <line className="kl-chart-crosshair" x1={activeX} x2={activeX} y1={y0} y2={y1} />}
        {active !== null &&
          activeX !== null &&
          rows.map((s) => {
            const v = value(s, active);
            return v === null ? null : (
              <circle key={`m${s.key}`} className="kl-chart-dot" cx={activeX} cy={scaleOf(sideOf(s))(v)} r={4.5} fill={colorOf(s)} />
            );
          })}
      </svg>

      {active !== null && (
        <DetailsBox
          x={horizontal ? x1 : (activeX ?? x0)}
          y={horizontal ? Math.min(height - 70, band.center(active) + band.step / 2 + 4) : y0}
          width={width}
          title={complete[active]}
          rows={detailRows(active)}
        />
      )}
    </div>
    {/* outside the role="img", which hides its children from screen readers */}
    <div className="kl-sr" aria-live="polite">
      {active !== null ? detailText(complete[active], detailRows(active)) : ''}
    </div>
    </>
  );
}
