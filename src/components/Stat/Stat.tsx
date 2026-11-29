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
export function Stat({ label, value, icon, color, href, onClick, loading, change, goodChange: goodChange = 'high', trend, animation, description, children, className }: StatProps) {
  const t = useMessages();
  const language = useLanguage();
  const text = typeof value === 'number' ? numberFormat(language).format(value) : value;
  const wentUp = (change ?? 0) >= 0;
  const good = wentUp === (goodChange === 'high');
  const style = color ? ({ '--ind-cor': color } as CSSProperties) : undefined;
  const actionable = !!href || !!onClick;
  return (
    <div className={cx('kl-stat', color && 'kl-stat--color', actionable && 'kl-stat--link', className)} style={style}>
      {href ? (
        <a className="kl-stat-link" href={href} onClick={onClick} aria-label={`${label}: ${text}`} />
      ) : onClick ? (
        <button type="button" className="kl-stat-link" onClick={onClick} aria-label={`${label}: ${text}`} />
      ) : null}
      <div className="kl-stat-top">
        <span className="kl-stat-label">{label}</span>
        {icon && (
          <span className="kl-stat-tile">
            <Icon icon={icon} />
          </span>
        )}
      </div>
      {loading ? (
        <Skeleton width="4.5rem" height="1.8rem" />
      ) : change === undefined ? (
        <div className="kl-stat-value">{text}</div>
      ) : (
        <div className="kl-stat-row">
          <span className="kl-stat-value">{text}</span>
          <span className={cx('kl-stat-var', good ? 'is-good' : 'is-bad')}>
            <Icon icon={wentUp ? 'arrow-up' : 'arrow-down'} />
            {numberFormat(language, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Math.abs(change))}%<span className="kl-sr">{wentUp ? t.chart.up : t.chart.down}</span>
          </span>
        </div>
      )}
      {trend && !loading && <Sparkline values={trend} animation={animation} />}
      {description && <div className="kl-stat-desc">{description}</div>}
      {children && <div className="kl-stat-footer">{children}</div>}
    </div>
  );
}

/** Responsive grid of stats. */
export function StatGroup({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('kl-stats', className)}>{children}</div>;
}
