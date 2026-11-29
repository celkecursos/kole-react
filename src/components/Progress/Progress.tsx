import type { CSSProperties } from 'react';
import { cx } from '../../utils/cx';
import './Progress.css';

export type ProgressColor = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'accent' | 'dark';

export interface ProgressSegment {
  value: number;
  color?: ProgressColor;
  /** Segment name (screen readers and the `inside` text). */
  label?: string;
}

export interface ProgressProps {
  /** Current value (0 to `max`). Ignored when there are `segments`. */
  value?: number;
  max?: number;
  /** Several bars stacked on the same track. */
  segments?: ProgressSegment[];
  color?: ProgressColor;
  /** `striped` = diagonal stripes · `gradient` = lighter at the start. */
  appearance?: 'solid' | 'striped' | 'gradient';
  /** Moving stripes (with `striped`). */
  animated?: boolean;
  /** The bar grows from zero when it appears. */
  animateIn?: boolean;
  height?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  /**
   * Where to show the value: `inside` the bar · at the `end` of the line · `popover` above the tip · `pill`
   * at the tip of the bar.
   */
  showValue?: 'none' | 'inside' | 'end' | 'popover' | 'pill';
  /** Dot at the tip of the bar. */
  marker?: boolean;
  /** Milestone points along the track (values, e.g. `[25, 50, 75]`). */
  milestones?: number[];
  /** Track in the light tone of the color. */
  coloredTrack?: boolean;
  /** Colored badge at the start of the bar (e.g. "Celulares"). */
  tag?: string;
  /** Accessible name (e.g. "Envio do arquivo"). */
  label?: string;
  /** Formats the displayed value (default: percentage). */
  format?: (value: number, max: number) => string;
  className?: string;
}

const pct = (v: number, max: number) => Math.max(0, Math.min(100, (v / max) * 100));
const DEFAULT = (v: number, max: number) => `${Math.round(pct(v, max))}%`;

/** Progress bar: simple, striped, gradient, with milestones, a value popover or several bars. */
export function Progress({
  value: value = 0,
  max = 100,
  segments,
  color: color = 'primary',
  appearance: appearance = 'solid',
  animated: animated = false,
  animateIn: entry = false,
  height: height = 'md',
  showValue: showValue = 'none',
  marker: marker = false,
  milestones,
  coloredTrack: coloredTrack = false,
  tag,
  label,
  format: format = DEFAULT,
  className,
}: ProgressProps) {
  const p = pct(value, max);
  const text = format(value, max);
  const barClass = (c: ProgressColor) =>
    cx(
      'kl-progress-bar',
      // always explicit: in a `primary` segment inside a bar of another color
      `kl-progress--${c}`,
      appearance !== 'solid' && `kl-progress-bar--${appearance}`,
      animated && 'kl-progress-bar--animated',
      entry && 'kl-progress-bar--income',
    );

  return (
    <div
      className={cx(
        'kl-progress',
        color !== 'primary' && `kl-progress--${color}`,
        `kl-progress--${height}`,
        coloredTrack && 'kl-progress--breadcrumb-colored',
        showValue === 'popover' && 'kl-progress--with-popover',
        className,
      )}
    >
      {tag && <span className="kl-progress-tag">{tag}</span>}
      {segments ? (
        <div className="kl-progress-breadcrumb" role="group" aria-label={label}>
          {segments.map((s, i) => (
            <div
              key={i}
              className={barClass(s.color ?? color)}
              style={{ width: `${pct(s.value, max)}%` }}
              role="progressbar"
              aria-label={s.label}
              aria-valuenow={s.value}
              aria-valuemin={0}
              aria-valuemax={max}
            >
              {showValue === 'inside' && <span className="kl-progress-text">{format(s.value, max)}</span>}
            </div>
          ))}
        </div>
      ) : (
        <div
          className="kl-progress-breadcrumb"
          role="progressbar"
          aria-label={label ?? tag}
          aria-valuenow={value}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuetext={text}
          style={{ '--prog-pct': `${p}%` } as CSSProperties}
        >
          <div className={barClass(color)} style={{ width: `${p}%` }}>
            {showValue === 'inside' && <span className="kl-progress-text">{text}</span>}
          </div>
          {milestones?.map((m) => (
            <span key={m} className={cx('kl-progress-milestone', m <= value && 'is-reached')} style={{ left: `${pct(m, max)}%` }} aria-hidden="true" />
          ))}
          {marker && <span className="kl-progress-marker" aria-hidden="true" />}
          {showValue === 'popover' && (
            <span className="kl-progress-popover" aria-hidden="true">
              {text}
            </span>
          )}
          {showValue === 'pill' && (
            <span className="kl-progress-pill" aria-hidden="true">
              {text}
            </span>
          )}
        </div>
      )}
      {showValue === 'end' && (
        <span className="kl-progress-value" aria-hidden="true">
          {segments ? format(segments.reduce((t, s) => t + s.value, 0), max) : text}
        </span>
      )}
    </div>
  );
}
