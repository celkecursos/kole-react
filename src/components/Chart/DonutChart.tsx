import { useState, type MouseEvent } from 'react';
import { cx } from '../../utils/cx';
import type { Column } from '../Table/Table';
import { readNumber } from './scales';
import { Swatch, ChartFrame, seriesColor, useActiveDot, useHiddenSeries, useChartMessages } from './ChartFrame';
import type { ChartDatum, ChartBaseProps } from './types';
import './DonutChart.css';
import { useLanguage } from '../../i18n/context';
import { numberFormat, interpolate } from '../../i18n/languages';

export interface DonutChartProps extends ChartBaseProps {
  /** Each item is a slice. Zero, negative or missing values are left out. */
  data: ChartDatum[];
  /** Field with the slice's name (e.g. the category). */
  labelKey: string;
  valueKey: string;
  /** Field with each slice's color (default: `--chart-1`, `--chart-2`… in order). */
  colorKey?: string;
  /** Formats the values (default: Brazilian number). E.g. `(v) => formatCurrency(v)`. */
  format?: (value: number) => string;
  /** Center text when no slice is active. Default: "Total" and the sum of the visible ones. */
  center?: { label?: string; value?: string };
  /**
   * Merges the smallest into an "Outros" slice from this count on (e.g. `6` shows the 5 largest and
   * "Outros"). Without it, shows all.
   */
  maxSlices?: number;
  othersLabel?: string;
  /** Ring thickness, as a fraction of the radius (0.1 to 0.9). Default `0.32`. */
  thickness?: number;
  /** Legend beside it (`side`, if it fits) or `below`. Default `side`. */
  legendPosition?: 'side' | 'below';
  /** Click on a slice (e.g. filter the category's transactions). */
  onSelect?: (item: ChartDatum, index: number) => void;
}

interface Slice {
  key: string;
  label: string;
  value: number;
  color: string;
  /** Index in `data` (-1 = "Others"). */
  index: number;
}

const TAU = Math.PI * 2;
/** Below this width, the legend moves below the ring. */
const SIDE_WIDTH = 460;

function slicesOf({ data, labelKey, valueKey, colorKey, maxSlices, othersLabel }: DonutChartProps & { othersLabel: string }): Slice[] {
  const all: Slice[] = [];
  data.forEach((d, index) => {
    const v = readNumber(d[valueKey]);
    if (v === null || v <= 0) return;
    const color = colorKey && typeof d[colorKey] === 'string' ? (d[colorKey] as string) : seriesColor(index);
    all.push({ key: `f${index}`, label: String(d[labelKey] ?? ''), value: v, color, index });
  });
  if (!maxSlices || all.length <= maxSlices) return all;
  const sorted = [...all].sort((a, b) => b.value - a.value);
  const kept = sorted.slice(0, Math.max(1, maxSlices - 1));
  const rest = sorted.slice(kept.length);
  // keeps the original order among the ones that stay
  const visible = all.filter((f) => kept.includes(f));
  return [...visible, { key: 'outros', label: othersLabel, value: rest.reduce((s, f) => s + f.value, 0), color: 'var(--chart-text)', index: -1 }];
}

/** Point on the circle; angle 0 = top, clockwise. */
const dot = (cx: number, cy: number, r: number, a: number) => [cx + r * Math.sin(a), cy - r * Math.cos(a)] as const;

function arc(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number): string {
  // full circle: two half arcs (a 360° SVG arc doesn't draw)
  if (a1 - a0 >= TAU - 1e-6) {
    const m = a0 + Math.PI;
    return `${arc(cx, cy, r0, r1, a0, m)} ${arc(cx, cy, r0, r1, m, a0 + TAU)}`;
  }
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const [x0, y0] = dot(cx, cy, r1, a0);
  const [x1, y1] = dot(cx, cy, r1, a1);
  const [x2, y2] = dot(cx, cy, r0, a1);
  const [x3, y3] = dot(cx, cy, r0, a0);
  return `M${x0} ${y0} A${r1} ${r1} 0 ${large} 1 ${x1} ${y1} L${x2} ${y2} A${r0} ${r0} 0 ${large} 0 ${x3} ${y3}Z`;
}

/** Share of each part in a whole (expenses by category, portfolio, sales channels). */
export function DonutChart(props: DonutChartProps) {
  const tg = useChartMessages();
  const language = useLanguage();
  const pct = (v: number) => numberFormat(language, { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(v);
  const { format: format = (v: number) => numberFormat(language, { maximumFractionDigits: 2 }).format(v), labelKey, valueKey } = props;
  const [hiddenSeries, toggle] = useHiddenSeries();
  const slices = slicesOf({ ...props, othersLabel: props.othersLabel ?? tg.others });
  const total = slices.reduce((s, f) => s + f.value, 0);

  const table = () => {
    const columns: Column<ChartDatum>[] = [
      { field: 'label', label: labelKey === 'label' ? tg.item : labelKey[0].toUpperCase() + labelKey.slice(1) },
      { field: 'value', label: valueKey === 'value' ? tg.value : valueKey[0].toUpperCase() + valueKey.slice(1), align: 'right', format: (v) => format(v as number) },
      { field: 'share', label: tg.share, align: 'right', format: (v) => pct(v as number) },
    ];
    return { columns, rows: slices.map((f) => ({ label: f.label, value: f.value, share: f.value / total })) };
  };

  return (
    // the legend is its own (with value and %): the frame's one is turned off
    <ChartFrame {...props} withoutData={slices.length === 0} legendItems={[]} table={table}>
      {(width) => <Ring {...props} format={format} width={width} slices={slices} hiddenSeries={hiddenSeries} toggle={(c) => toggle(c, slices.length)} />}
    </ChartFrame>
  );
}

function Ring({
  title,
  description,
  height: height = 240,
  legend: legend = true,
  center,
  thickness: thickness = 0.32,
  legendPosition: legendPosition = 'side',
  onSelect,
  data,
  format,
  width,
  slices,
  hiddenSeries,
  toggle,
}: DonutChartProps & {
  format: (v: number) => string;
  width: number;
  slices: Slice[];
  hiddenSeries: ReadonlySet<string>;
  toggle: (key: string) => void;
}) {
  const tg = useChartMessages();
  const language = useLanguage();
  const visible = slices.filter((f) => !hiddenSeries.has(f.key));
  const { active, setActive, onKeyDown } = useActiveDot(visible.length);
  const [focused, setFocused] = useState(false);
  const total = visible.reduce((s, f) => s + f.value, 0);

  const beside = legend && legendPosition === 'side' && width >= SIDE_WIDTH;
  const side = Math.max(120, Math.min(height, beside ? width * 0.45 : width));
  const c = side / 2;
  const r1 = c - 6;
  const r0 = r1 * (1 - Math.min(0.9, Math.max(0.1, thickness)));

  // accumulated angles; a minimal gap separates the slices
  let acc = 0;
  const arcs = visible.map((f) => {
    const a0 = (acc / total) * TAU;
    acc += f.value;
    return { ...f, a0, a1: (acc / total) * TAU };
  });

  const atPosition = (e: MouseEvent<HTMLDivElement>): number | null => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left - c;
    const y = e.clientY - r.top - c;
    const d = Math.hypot(x, y);
    if (d < r0 - 4 || d > r1 + 8) return null;
    let a = Math.atan2(x, -y);
    if (a < 0) a += TAU;
    const i = arcs.findIndex((f) => a >= f.a0 && a < f.a1);
    return i < 0 ? null : i;
  };

  const f = active === null ? null : arcs[active];
  const part = (v: number) => numberFormat(language, { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(total ? v / total : 0);
  const activeText = f ? `${f.label}: ${format(f.value)}, ${part(f.value)}` : '';
  const summary = [title, description, interpolate(tg.totalOf, { value: format(total) }), ...arcs.map((a) => `${a.label} ${part(a.value)}`)].filter(Boolean).join('. ');

  return (
    <div className={cx('kl-donut', beside ? 'kl-donut--side' : 'kl-donut--below')}>
      <div
        className={cx('kl-chart-plot', 'kl-donut-plot', onSelect && f && 'is-clickable')}
        style={{ width: side, height: side }}
        role="img"
        aria-label={summary}
        tabIndex={0}
        onPointerMove={(e) => setActive(atPosition(e))}
        onPointerDown={(e) => setActive(atPosition(e))}
        onPointerLeave={() => !focused && setActive(null)}
        onClick={(e) => {
          const i = atPosition(e);
          const target = i === null ? null : arcs[i];
          if (target && target.index >= 0) onSelect?.(data[target.index], target.index);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && f && f.index >= 0 && onSelect) {
            e.preventDefault();
            onSelect(data[f.index], f.index);
            return;
          }
          onKeyDown(e);
        }}
        onFocus={() => {
          setFocused(true);
          if (active === null && visible.length) setActive(0);
        }}
        onBlur={() => {
          setFocused(false);
          setActive(null);
        }}
      >
        <svg className="kl-chart-svg kl-donut-svg" width={side} height={side} aria-hidden="true">
          <g className="kl-donut-slices" style={{ transformOrigin: `${c}px ${c}px` }}>
            {arcs.map((a, i) => (
              <path
                key={a.key}
                className={cx('kl-donut-slice', active !== null && i !== active && 'is-dimmed')}
                d={arc(c, c, i === active ? r0 - 2 : r0, i === active ? r1 + 5 : r1, a.a0, a.a1)}
                fill={a.color}
              />
            ))}
          </g>
        </svg>
        <div className="kl-donut-center" aria-hidden="true" style={{ width: r0 * 1.6 }}>
          <span className="kl-donut-center-label">{f ? f.label : center?.label ?? tg.total}</span>
          <span className="kl-donut-center-value">{f ? format(f.value) : center?.value ?? format(total)}</span>
          {f && <span className="kl-donut-center-part">{part(f.value)}</span>}
        </div>
      </div>
      {legend && (
        <ul className="kl-donut-legend" aria-label={interpolate(tg.slices, { title })}>
          {slices.map((slice) => {
            const isHidden = hiddenSeries.has(slice.key);
            const i = arcs.findIndex((a) => a.key === slice.key);
            return (
              <li key={slice.key}>
                <button
                  type="button"
                  className={cx('kl-donut-legend-item', isHidden && 'is-hidden', i >= 0 && i === active && 'is-active')}
                  aria-pressed={!isHidden}
                  title={isHidden ? tg.showSlice : tg.hideSlice}
                  onClick={() => toggle(slice.key)}
                  onPointerEnter={() => i >= 0 && setActive(i)}
                  onPointerLeave={() => !focused && setActive(null)}
                >
                  <Swatch color={slice.color} shape="point" />
                  <span className="kl-donut-legend-label">{slice.label}</span>
                  <span className="kl-donut-legend-value">{format(slice.value)}</span>
                  <span className="kl-donut-legend-part">{isHidden ? '—' : part(slice.value)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="kl-sr" aria-live="polite">
        {activeText}
      </div>
    </div>
  );
}
