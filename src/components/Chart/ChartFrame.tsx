import { useCallback, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Button } from '../Button/Button';
import { Skeleton } from '../Skeleton/Skeleton';
import { Table, type Column } from '../Table/Table';
import { EmptyState } from '../EmptyState/EmptyState';
import { useChartLanguage } from './scales';
import type { ChartDatum, ChartBaseProps } from './types';
import './ChartFrame.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export type LegendShape = 'line' | 'bar' | 'point';

export interface LegendItem {
  key: string;
  label: string;
  color: string;
  shape: LegendShape;
  dashed?: boolean;
  visible: boolean;
}

export interface ChartTable {
  columns: Column<ChartDatum>[];
  rows: ChartDatum[];
}

interface ChartFrameProps extends ChartBaseProps {
  withoutData: boolean;
  legendItems?: LegendItem[];
  onSeriesToggle?: (key: string) => void;
  /** Mounted only when the person asks for the table. */
  table: () => ChartTable;
  /** Text below the chart (e.g. a statistic computed by the app). */
  rating?: ReactNode;
  /** The chart itself, drawn at the container's width. */
  children: (width: number) => ReactNode;
}

/** Element width, following the container (the SVG is redrawn, not stretched). */
export function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setWidth(Math.floor(el.clientWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/** Legend and details-box swatch: stroke (line), square (bar) or circle (point). */
export function Swatch({ color, shape, dashed }: { color: string; shape: LegendShape; dashed?: boolean }) {
  return (
    <svg className="kl-chart-swatch" width="16" height="10" viewBox="0 0 16 10" aria-hidden="true">
      {shape === 'line' ? (
        <line x1="1" y1="5" x2="15" y2="5" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeDasharray={dashed ? '3 3' : undefined} />
      ) : shape === 'point' ? (
        <circle cx="8" cy="5" r="4" fill={color} />
      ) : (
        <rect x="3" y="0" width="10" height="10" rx="2" fill={color} />
      )}
    </svg>
  );
}

/**
 * Internal: chart texts in the active language. Also records the language
 * for the pure functions in `scales.ts` (axis numbers and dates).
 */
export function useChartMessages() {
  useChartLanguage(useLanguage());
  return useMessages().chart;
}

/** Shared chart skeleton: title, legend, view data, loading and empty. */
export function ChartFrame({
  title,
  height: height = 280,
  legend: legend = true,
  loading,
  emptyText: emptyTextProp,
  viewData: viewData = true,
  animation,
  className,
  withoutData,
  legendItems: legendItems = [],
  onSeriesToggle,
  table,
  rating: note,
  children,
}: ChartFrameProps) {
  const tg = useChartMessages();
  const emptyText = emptyTextProp ?? tg.empty;
  const [asTable, setAsTable] = useState(false);
  const [area, width] = useWidth<HTMLDivElement>();
  const showLegend = legend && legendItems.length > 1 && !loading && !withoutData && !asTable;
  const t = asTable && !loading && !withoutData ? table() : null;

  return (
    <figure className={cx('kl-chart', animation && 'kl-chart--animated', className)}>
      <div className="kl-chart-top">
        <figcaption className="kl-chart-title">{title}</figcaption>
        {viewData && !loading && !withoutData && (
          <Button
            label={asTable ? tg.viewChart : tg.viewData}
            icon={asTable ? 'chart-column' : 'table'}
            appearance="text"
            severity="secondary"
            size="small"
            pressed={asTable}
            onClick={() => setAsTable((v) => !v)}
          />
        )}
      </div>
      {showLegend && (
        <div className="kl-chart-legend" role="group" aria-label={interpolate(tg.series, { title })}>
          {legendItems.map((item) => (
            <button
              key={item.key}
              type="button"
              className={cx('kl-chart-legend-item', !item.visible && 'is-hidden')}
              aria-pressed={item.visible}
              title={item.visible ? tg.hideSeries : tg.showSeries}
              onClick={() => onSeriesToggle?.(item.key)}
            >
              <Swatch color={item.color} shape={item.shape} dashed={item.dashed} />
              {item.label}
            </button>
          ))}
        </div>
      )}
      <div ref={area} className="kl-chart-area">
        {loading ? (
          <Skeleton height={`${height}px`} />
        ) : withoutData ? (
          <EmptyState title={emptyText} icon="chart-column" />
        ) : t ? (
          <Table label={title} columns={t.columns} rows={t.rows} appearance="grid" />
        ) : (
          width > 0 && children(width)
        )}
      </div>
      {note && !loading && !withoutData && <p className="kl-chart-note">{note}</p>}
    </figure>
  );
}

/** Legend: hides/shows a series, but never the last visible one (the chart would be blank). */
export function useHiddenSeries() {
  const [hiddenSeries, setHiddenSeries] = useState<ReadonlySet<string>>(new Set());
  const toggle = useCallback((key: string, total: number) => {
    setHiddenSeries((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else if (total - next.size > 1) next.add(key);
      return next;
    });
  }, []);
  return [hiddenSeries, toggle] as const;
}

/** Active point of the details box: mouse, touch and keyboard arrows walk through the items. */
export function useActiveDot(total: number) {
  const [active, setActive] = useState<number | null>(null);
  const onKeyDown = (e: KeyboardEvent) => {
    if (!total) return;
    const current = active ?? -1;
    const next =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? Math.min(total - 1, current + 1)
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? Math.max(0, current < 0 ? 0 : current - 1)
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? total - 1
              : null;
    if (e.key === 'Escape') {
      setActive(null);
      return;
    }
    if (next === null) return;
    e.preventDefault();
    setActive(next);
  };
  return { active: active !== null && active < total ? active : null, setActive, onKeyDown };
}

export interface DetailRow {
  key: string;
  label: string;
  color: string;
  shape: LegendShape;
  value: string;
}

/** Details box, next to position `x` (flips to the left on the right half). */
export function DetailsBox({ x, y = 8, width, title, rows }: { x: number; y?: number; width: number; title: string; rows: DetailRow[] }) {
  const toRight = x <= width / 2;
  return (
    <div className="kl-chart-box" style={toRight ? { left: x + 12, top: y } : { right: width - x + 12, top: y }} aria-hidden="true">
      <div className="kl-chart-box-title">{title}</div>
      {rows.map((l) => (
        <div key={l.key} className="kl-chart-box-row">
          <Swatch color={l.color} shape={l.shape} />
          <span className="kl-chart-box-label">{l.label}</span>
          <span className="kl-chart-box-value">{l.value}</span>
        </div>
      ))}
    </div>
  );
}

/** Details-box text for screen readers (the visual box is hidden from them). */
export function detailText(title: string, rows: DetailRow[]): string {
  return [title, ...rows.map((l) => `${l.label}: ${l.value}`)].join('. ');
}

/**
 * Clip that reveals the drawing from left to right, on the animated entrance
 * (lines, areas and points). The rectangle covers the whole SVG: at the end of the
 * animation, it clips nothing.
 */
export function useReveal(animation: boolean | undefined, width: number, height: number) {
  const id = `kl-chart-rev-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  if (!animation) return { clip: undefined, definition: null };
  return {
    clip: `url(#${id})`,
    definition: (
      <defs>
        <clipPath id={id}>
          <rect className="kl-chart-reveal" x={0} y={-20} width={width} height={height + 40} />
        </clipPath>
      </defs>
    ),
  };
}

/** Default series color by position: `--chart-1`, `--chart-2`… */
export function seriesColor(index: number, color?: string): string {
  return color ?? `var(--chart-${(index % 6) + 1})`;
}
