import { dateFormat, numberFormat, type Language } from '../../i18n/languages';
import { getMessages } from '../../i18n/messages';
import { formatBrDate } from '../../utils/dates';
import { formatNumber } from '../../utils/text';
import type { ChartAxis, ChartXAxis, ChartValue } from './types';

/* ---------- idioma ---------- */

// The render language: each chart records the context's one before
// drawing (there's one language per app, so the pure functions here can read it).
let language: Language = 'pt-BR';

/** Internal: the chart records the active language before drawing. */
export function useChartLanguage(i: Language): void {
  language = i;
}

/* ---------- numbers ---------- */

const num = (v: number) => numberFormat(language, { maximumFractionDigits: 2 }).format(v);

/** Value in the details box and the table: `1.234,5 mm`. */
export function formatValue(value: ChartValue | undefined, axis?: ChartAxis): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return getMessages(language).chart.noValue;
  const text = axis?.format ? axis.format(value) : num(value);
  return axis?.unit ? `${text} ${axis.unit}` : text;
}

/** Axis label: compact from 10 thousand on (`12,4 mil`). */
export function formatStep(value: number, axis?: ChartAxis): string {
  if (axis?.format) return axis.format(value);
  return formatNumber(value, { compact: Math.abs(value) >= 10000, language });
}

/** Reads the field as a number; text, `undefined` and `NaN` become `null` (no data). */
export function readNumber(value: unknown): ChartValue {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** "Round" step of 1, 2 or 5 × 10ⁿ, the closest one above the raw step. */
export function roundStep(raw: number): number {
  if (!(raw > 0)) return 1;
  const base = 10 ** Math.floor(Math.log10(raw));
  const f = raw / base;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * base;
}

export interface RoundDomain {
  from: number;
  until: number;
  steps: number[];
}

/** Domain widened to multiples of the step, with about `target` divisions. */
export function roundDomain(minValue: number, maxValue: number, target = 5): RoundDomain {
  let min = minValue;
  let max = maxValue;
  if (min === max) {
    const slack = min === 0 ? 1 : Math.abs(min) * 0.1;
    min -= slack;
    max += slack;
  }
  const step = roundStep((max - min) / Math.max(1, target));
  const decimals = Math.max(0, -Math.floor(Math.log10(step)));
  const de = Math.floor(min / step + 1e-9) * step;
  const until = Math.ceil(max / step - 1e-9) * step;
  const steps: number[] = [];
  for (let v = de; v <= until + step / 2; v += step) steps.push(Number(v.toFixed(decimals)));
  return { from: steps[0], until: steps[steps.length - 1], steps };
}

export interface LinearScale {
  (value: number): number;
  from: number;
  until: number;
  steps: number[];
}

/** Linear scale from `[from, until]` to `[p0, p1]` (in px), with the domain's round steps. */
export function linearScale(domain: RoundDomain, p0: number, p1: number): LinearScale {
  const { from: de, until } = domain;
  const k = until === de ? 0 : (p1 - p0) / (until - de);
  const scale = ((v: number) => p0 + (v - de) * k) as LinearScale;
  scale.from = de;
  scale.until = until;
  scale.steps = domain.steps;
  return scale;
}

/** Y-axis domain from the values, respecting the axis' `min`/`max`. */
export function axisDomain(values: number[], axis: ChartAxis | undefined, target: number, withZero: boolean): RoundDomain {
  let min = values.length ? Math.min(...values) : 0;
  let max = values.length ? Math.max(...values) : 1;
  if (withZero) {
    min = Math.min(min, 0);
    max = Math.max(max, 0);
  }
  if (axis?.min !== undefined) min = axis.min;
  if (axis?.max !== undefined) max = axis.max;
  const d = roundDomain(min, max, target);
  // a limit asked by the app is exact, without rounding outward
  if (axis?.min === undefined && axis?.max === undefined) return d;
  const de = axis?.min ?? d.from;
  const until = axis?.max ?? d.until;
  return { from: de, until, steps: d.steps.filter((p) => p >= de - 1e-9 && p <= until + 1e-9) };
}

/* ---------- categorias ---------- */

export interface BandScale {
  /** Start of item `i`'s band (px). */
  start(i: number): number;
  center(i: number): number;
  /** Usable band width (without the gap between bands). */
  width: number;
  /** Width of a whole band, gap included. */
  step: number;
  /** Item under the position in px. */
  index(px: number): number;
}

/** One band per item, with `spacing` (0 to 1) of slack between them. */
export function bandScale(n: number, p0: number, p1: number, spacing = 0.2): BandScale {
  const step = n > 0 ? (p1 - p0) / n : 0;
  const width = step * (1 - spacing);
  return {
    start: (i) => p0 + i * step + (step - width) / 2,
    center: (i) => p0 + i * step + step / 2,
    width,
    step,
    index: (px) => Math.min(n - 1, Math.max(0, Math.floor((px - p0) / (step || 1)))),
  };
}

/* ---------- dates ---------- */

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** `Date`, timestamp or text (`yyyy-mm-dd`, `yyyy-mm`, ISO). Text without a time is read in local time. */
export function readDate(value: unknown): Date | null {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value === 'number') return Number.isFinite(value) ? new Date(value) : null;
  if (typeof value !== 'string') return null;
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(value);
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, m[3] ? Number(m[3]) : 1);
  const t = Date.parse(value);
  return Number.isNaN(t) ? null : new Date(t);
}

type Granularity = 'day' | 'month' | 'year';

/** By the smallest distance between consecutive dates: yearly, monthly or daily. */
function granularity(dates: Date[]): Granularity {
  const t = dates.map((d) => d.getTime()).sort((a, b) => a - b);
  let smallest = Infinity;
  for (let i = 1; i < t.length; i++) if (t[i] > t[i - 1]) smallest = Math.min(smallest, t[i] - t[i - 1]);
  const days = smallest / 86_400_000;
  if (!Number.isFinite(days)) return dates.every((d) => d.getMonth() === 0 && d.getDate() === 1) ? 'year' : 'day';
  return days >= 360 ? 'year' : days >= 28 ? 'month' : 'day';
}

const doisDigitos = (n: number) => String(n).padStart(2, '0');

/** Short (axis: `jan/21`) and full (details box: `jan/2021`) formatters for these dates. */
export function dateFormatters(dates: Date[]): { short: (d: Date) => string; full: (d: Date) => string } {
  const g = granularity(dates);
  if (g === 'year') return { short: (d) => String(d.getFullYear()), full: (d) => String(d.getFullYear()) };
  // pt-BR: jan/26 and 13/11 (as it always was); other languages: short month name and the Intl order
  const ptBR = language === 'pt-BR';
  const month = (d: Date) => (ptBR ? MONTHS[d.getMonth()] : dateFormat(language, { month: 'short' }).format(d).replace('.', ''));
  if (g === 'month') {
    return {
      short: (d) => `${month(d)}/${String(d.getFullYear()).slice(2)}`,
      full: (d) => `${month(d)}/${d.getFullYear()}`,
    };
  }
  if (!ptBR) {
    return {
      short: (d) => dateFormat(language, { day: '2-digit', month: '2-digit' }).format(d),
      full: (d) => dateFormat(language, { day: '2-digit', month: '2-digit', year: 'numeric' }).format(d),
    };
  }
  return { short: (d) => `${doisDigitos(d.getDate())}/${doisDigitos(d.getMonth() + 1)}`, full: formatBrDate };
}

/** X-axis (short) and details-box (full) labels, one per item. */
export function xAxisLabels(values: unknown[], xAxis: ChartXAxis): { short: string[]; complete: string[] } {
  if (xAxis.format) {
    const f = xAxis.format;
    const r = values.map((v) => (v === null || v === undefined ? '' : f(v as string | number | Date)));
    return { short: r, complete: r };
  }
  if (xAxis.type === 'date') {
    const dates = values.map(readDate);
    const { short, full } = dateFormatters(dates.filter((d): d is Date => !!d));
    return { short: dates.map((d) => (d ? short(d) : '')), complete: dates.map((d) => (d ? full(d) : '')) };
  }
  if (xAxis.type === 'number') {
    const r = values.map((v) => (typeof v === 'number' ? num(v) : String(v ?? '')));
    return { short: r, complete: r };
  }
  const r = values.map((v) => String(v ?? ''));
  return { short: r, complete: r };
}

/** Numeric X-axis value (`date` becomes a timestamp); `null` if unreadable. */
export function xPosition(value: unknown, type: ChartXAxis['type']): number | null {
  if (type === 'date') return readDate(value)?.getTime() ?? null;
  return readNumber(value);
}

/* ---------- texto ---------- */

/**
 * Approximate text width in px (Inter at 12px, with slack). A fixed estimate: the
 * drawing doesn't depend on the font having loaded, and the visual test always comes out the same.
 */
export function textWidth(text: string, size = 12): number {
  return text.length * size * 0.56;
}

/**
 * Indices whose labels fit without overlapping, walking from left to right
 * (the first one always goes in). `posicoes` in px, in item order.
 */
export function fittingLabels(positions: number[], labels: string[], slack = 10): number[] {
  const escolhidos: number[] = [];
  let end = -Infinity;
  positions.forEach((p, i) => {
    const half = textWidth(labels[i]) / 2;
    if (!labels[i] || p - half < end + slack) return;
    escolhidos.push(i);
    end = p + half;
  });
  return escolhidos;
}

/**
 * One label every N items, with a fixed N (for same-size bands): the same
 * spacing from start to end of the axis.
 */
export function everyNthLabel(step: number, labels: string[], slack = 10): number[] {
  const largest = Math.max(0, ...labels.map((r) => textWidth(r)));
  const n = Math.max(1, Math.ceil((largest + slack) / Math.max(1, step)));
  return labels.map((_, i) => i).filter((i) => i % n === 0);
}

/* ---------- statistics ---------- */

export interface LinearRegression {
  slope: number;
  intercept: number;
  /** Pearson correlation. */
  r: number;
  r2: number;
  n: number;
}

/**
 * Least-squares line (`y = slope × x + intercept`) with `r`, `r²` and `n`.
 * Points with a non-numeric `x` or `y` are left out. `null` with fewer than 3 points or
 * zero variance in `x` or `y`.
 */
export function linearRegression(points: ReadonlyArray<{ x: number | null; y: number | null }>): LinearRegression | null {
  const validos = points.filter(
    (p): p is { x: number; y: number } => typeof p.x === 'number' && typeof p.y === 'number' && Number.isFinite(p.x) && Number.isFinite(p.y),
  );
  const n = validos.length;
  if (n < 3) return null;
  const mx = validos.reduce((s, p) => s + p.x, 0) / n;
  const my = validos.reduce((s, p) => s + p.y, 0) / n;
  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  for (const p of validos) {
    sxx += (p.x - mx) ** 2;
    syy += (p.y - my) ** 2;
    sxy += (p.x - mx) * (p.y - my);
  }
  if (sxx === 0 || syy === 0) return null;
  const slope = sxy / sxx;
  const r = sxy / Math.sqrt(sxx * syy);
  return { slope, intercept: my - slope * mx, r, r2: r * r, n };
}
