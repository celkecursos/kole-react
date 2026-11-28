import { useId } from 'react';
import { cx } from '../../utils/cx';
import './Sparkline.css';

export interface SparklineProps {
  values: number[];
  /** The line draws from left to right when it appears (never with "reduce motion"). */
  animation?: boolean;
  className?: string;
}

/**
 * Small line without axes (sparkline), in the stat's `--ind-cor` color or `--chart-1`.
 * Decorative: the value as text is up to whoever uses it.
 */
export function Sparkline({ values: valores, animation: animacao, className }: SparklineProps) {
  const id = `kl-chart-mini-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const v = valores.filter((x) => Number.isFinite(x));
  if (v.length < 2) return null;
  const min = Math.min(...v);
  const max = Math.max(...v);
  const faixa = max - min || 1;
  // fixed viewBox stretched to the width; the stroke doesn't thicken (non-scaling-stroke)
  const pontos = v.map((x, i) => `${((i / (v.length - 1)) * 100).toFixed(2)},${(28 - ((x - min) / faixa) * 24).toFixed(2)}`).join(' ');
  return (
    <svg className={cx('kl-chart-mini', animacao && 'kl-chart-mini--animated', className)} viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">
      {animacao && (
        <defs>
          <clipPath id={id}>
            <rect className="kl-chart-mini-reveal" x={-2} y={-4} width={104} height={40} />
          </clipPath>
        </defs>
      )}
      <polyline points={pontos} vectorEffect="non-scaling-stroke" clipPath={animacao ? `url(#${id})` : undefined} />
    </svg>
  );
}
