import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import { Sparkline } from '../Chart/Sparkline';
import { Skeleton } from '../Skeleton/Skeleton';
import './Stat.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { numberFormat } from '../../i18n/languages';

export interface StatProps {
  label: string;
  value: number | string;
  icon?: IconProp;
  /** Accent color (any CSS color, preferably a token: `var(--success-solid)`). */
  color?: string;
  /** Makes the card a link. */
  href?: string;
  onClick?: () => void;
  loading?: boolean;
  /** Change in % (e.g. `1.31` or `-9.26`): arrow and color next to the value. */
  change?: number;
  /** Which direction is good (green). Default: `high`; use `low` for expenses, rejections… */
  goodChange?: 'high' | 'low';
  /** Series for a sparkline below the value, in the `color` color (or `--chart-1`). No axes: just the shape of the trend. */
  trend?: number[];
  /** Animates the `trend` sparkline when it appears (never with "reduce motion"). Default `false`. */
  animation?: boolean;
  /** Small line below the value (e.g. "há 6 min"). */
  description?: ReactNode;
  /** Footer (change, comparison…). */
  children?: ReactNode;
  className?: string;
}


/** KPI card for dashboards. */
export function Stat({ label: rotulo, value: valor, icon: icone, color: cor, href, onClick: aoClicar, loading: carregando, change: variacao, goodChange: variacaoBoa = 'high', trend: tendencia, animation: animacao, description: descricao, children, className }: StatProps) {
  const t = useMessages();
  const idioma = useLanguage();
  const texto = typeof valor === 'number' ? numberFormat(idioma).format(valor) : valor;
  const subiu = (variacao ?? 0) >= 0;
  const boa = subiu === (variacaoBoa === 'high');
  const estilo = cor ? ({ '--ind-cor': cor } as CSSProperties) : undefined;
  const acionavel = !!href || !!aoClicar;
  return (
    <div className={cx('kl-stat', cor && 'kl-stat--color', acionavel && 'kl-stat--link', className)} style={estilo}>
      {href ? (
        <a className="kl-stat-link" href={href} onClick={aoClicar} aria-label={`${rotulo}: ${texto}`} />
      ) : aoClicar ? (
        <button type="button" className="kl-stat-link" onClick={aoClicar} aria-label={`${rotulo}: ${texto}`} />
      ) : null}
      <div className="kl-stat-top">
        <span className="kl-stat-label">{rotulo}</span>
        {icone && (
          <span className="kl-stat-tile">
            <Icon icon={icone} />
          </span>
        )}
      </div>
      {carregando ? (
        <Skeleton width="4.5rem" height="1.8rem" />
      ) : variacao === undefined ? (
        <div className="kl-stat-value">{texto}</div>
      ) : (
        <div className="kl-stat-row">
          <span className="kl-stat-value">{texto}</span>
          <span className={cx('kl-stat-var', boa ? 'is-boa' : 'is-ruim')}>
            <Icon icon={subiu ? 'arrow-up' : 'arrow-down'} />
            {numberFormat(idioma, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Math.abs(variacao))}%<span className="kl-sr">{subiu ? t.grafico.alta : t.grafico.queda}</span>
          </span>
        </div>
      )}
      {tendencia && !carregando && <Sparkline values={tendencia} animation={animacao} />}
      {descricao && <div className="kl-stat-desc">{descricao}</div>}
      {children && <div className="kl-stat-footer">{children}</div>}
    </div>
  );
}

/** Responsive grid of stats. */
export function StatGroup({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('kl-stats', className)}>{children}</div>;
}
