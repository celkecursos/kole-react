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
  format?: (valor: number, max: number) => string;
  className?: string;
}

const pct = (v: number, max: number) => Math.max(0, Math.min(100, (v / max) * 100));
const PADRAO = (v: number, max: number) => `${Math.round(pct(v, max))}%`;

/** Progress bar: simple, striped, gradient, with milestones, a value popover or several bars. */
export function Progress({
  value: valor = 0,
  max = 100,
  segments: segmentos,
  color: cor = 'primary',
  appearance: aparencia = 'solid',
  animated: animado = false,
  animateIn: entrada = false,
  height: altura = 'md',
  showValue: mostrarValor = 'none',
  marker: marcador = false,
  milestones: marcos,
  coloredTrack: trilhaColorida = false,
  tag: etiqueta,
  label: rotulo,
  format: formatar = PADRAO,
  className,
}: ProgressProps) {
  const p = pct(valor, max);
  const texto = formatar(valor, max);
  const classeBarra = (c: ProgressColor) =>
    cx(
      'kl-progress-bar',
      // always explicit: in a `primary` segment inside a bar of another color
      `kl-progress--${c}`,
      aparencia !== 'solid' && `kl-progress-bar--${aparencia}`,
      animado && 'kl-progress-bar--animated',
      entrada && 'kl-progress-bar--income',
    );

  return (
    <div
      className={cx(
        'kl-progress',
        cor !== 'primary' && `kl-progress--${cor}`,
        `kl-progress--${altura}`,
        trilhaColorida && 'kl-progress--breadcrumb-colored',
        mostrarValor === 'popover' && 'kl-progress--with-popover',
        className,
      )}
    >
      {etiqueta && <span className="kl-progress-tag">{etiqueta}</span>}
      {segmentos ? (
        <div className="kl-progress-breadcrumb" role="group" aria-label={rotulo}>
          {segmentos.map((s, i) => (
            <div
              key={i}
              className={classeBarra(s.color ?? cor)}
              style={{ width: `${pct(s.value, max)}%` }}
              role="progressbar"
              aria-label={s.label}
              aria-valuenow={s.value}
              aria-valuemin={0}
              aria-valuemax={max}
            >
              {mostrarValor === 'inside' && <span className="kl-progress-text">{formatar(s.value, max)}</span>}
            </div>
          ))}
        </div>
      ) : (
        <div
          className="kl-progress-breadcrumb"
          role="progressbar"
          aria-label={rotulo ?? etiqueta}
          aria-valuenow={valor}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuetext={texto}
          style={{ '--prog-pct': `${p}%` } as CSSProperties}
        >
          <div className={classeBarra(cor)} style={{ width: `${p}%` }}>
            {mostrarValor === 'inside' && <span className="kl-progress-text">{texto}</span>}
          </div>
          {marcos?.map((m) => (
            <span key={m} className={cx('kl-progress-milestone', m <= valor && 'is-atingido')} style={{ left: `${pct(m, max)}%` }} aria-hidden="true" />
          ))}
          {marcador && <span className="kl-progress-marker" aria-hidden="true" />}
          {mostrarValor === 'popover' && (
            <span className="kl-progress-popover" aria-hidden="true">
              {texto}
            </span>
          )}
          {mostrarValor === 'pill' && (
            <span className="kl-progress-pill" aria-hidden="true">
              {texto}
            </span>
          )}
        </div>
      )}
      {mostrarValor === 'end' && (
        <span className="kl-progress-value" aria-hidden="true">
          {segmentos ? formatar(segmentos.reduce((t, s) => t + s.value, 0), max) : texto}
        </span>
      )}
    </div>
  );
}
