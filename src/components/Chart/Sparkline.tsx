import { useId } from 'react';
import { cx } from '../../utils/cx';
import './Sparkline.css';

export interface SparklineProps {
  values: number[];
  /** A linha se desenha da esquerda para a direita ao aparecer (nunca com "reduzir movimento"). */
  animation?: boolean;
  className?: string;
}

/**
 * Linha pequena, sem eixos (sparkline), na cor `--ind-cor` do indicador ou `--chart-1`.
 * Decorativa: o valor em texto fica com quem a usa.
 */
export function Sparkline({ values: valores, animation: animacao, className }: SparklineProps) {
  const id = `kl-chart-mini-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const v = valores.filter((x) => Number.isFinite(x));
  if (v.length < 2) return null;
  const min = Math.min(...v);
  const max = Math.max(...v);
  const faixa = max - min || 1;
  // viewBox fixo e esticado na largura; o traço não engrossa (non-scaling-stroke)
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
