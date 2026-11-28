import { cx } from '../../utils/cx';
import './StatsBar.css';

export interface SiteStat {
  /** The number already formatted (e.g. "1.200", "4,9/5"). */
  value: string;
  /** In orange, right after it (e.g. "+", "%", "h"). */
  suffix?: string;
  label: string;
}

export interface StatsBarProps {
  items: SiteStat[];
  /**
   * `band` = rounded navy block, large numbers · `cards` = one light card per number · `simple` = just the
   * numbers, to sit on the hero strip.
   */
  appearance?: 'band' | 'cards' | 'simple';
  /** List name for screen readers (e.g. "Números da empresa"). */
  label?: string;
  className?: string;
}

/** Highlight numbers (customers, satisfaction, years in business). */
export function StatsBar({ items: itens, appearance: aparencia = 'band', label: rotulo, className }: StatsBarProps) {
  return (
    <div className={cx('kl-stats-bar', `kl-stats-bar--${aparencia}`, className)} role="list" aria-label={rotulo}>
      {aparencia === 'band' && <div className="kl-stats-bar-glow" aria-hidden="true" />}
      {itens.map((n) => (
        <div key={n.label} className="kl-stats-bar-item" role="listitem">
          <div className="kl-stats-bar-value">
            {n.value}
            {n.suffix && <span className="kl-stats-bar-suffix">{n.suffix}</span>}
          </div>
          <div className="kl-stats-bar-label">{n.label}</div>
        </div>
      ))}
    </div>
  );
}
