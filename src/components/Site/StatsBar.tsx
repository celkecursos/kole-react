import { cx } from '../../utils/cx';
import './StatsBar.css';

export interface SiteStat {
  /** O número já formatado (ex.: "1.200", "4,9/5"). */
  value: string;
  /** Em laranja, logo depois (ex.: "+", "%", "h"). */
  suffix?: string;
  label: string;
}

export interface StatsBarProps {
  items: SiteStat[];
  /**
   * `band` = bloco marinho arredondado, números grandes · `cards` = um cartão claro por número ·
   * `simple` = só os números, para ficar sobre a faixa de abertura.
   */
  appearance?: 'band' | 'cards' | 'simple';
  /** Nome da lista para leitor de tela (ex.: "Números da empresa"). */
  label?: string;
  className?: string;
}

/** Números de destaque (clientes, satisfação, anos de mercado). */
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
