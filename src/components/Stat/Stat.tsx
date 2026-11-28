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
  /** Cor de destaque (qualquer cor CSS, de preferência um token: `var(--success-solid)`). */
  color?: string;
  /** Torna o card um link. */
  href?: string;
  onClick?: () => void;
  loading?: boolean;
  /** Variação em % (ex.: `1.31` ou `-9.26`): seta e cor ao lado do valor. */
  change?: number;
  /** Qual direção é boa (verde). Padrão: `high`; use `low` para despesas, rejeições… */
  goodChange?: 'high' | 'low';
  /** Série para um minigráfico abaixo do valor, na cor de `color` (ou `--chart-1`). Sem eixos: só a forma da tendência. */
  trend?: number[];
  /** Anima o minigráfico da `trend` ao aparecer (nunca com "reduzir movimento"). Padrão `false`. */
  animation?: boolean;
  /** Linha miúda abaixo do valor (ex.: "há 6 min"). */
  description?: ReactNode;
  /** Rodapé (variação, comparação…). */
  children?: ReactNode;
  className?: string;
}


/** Card de KPI para dashboards. */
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

/** Grade responsiva de indicadores. */
export function StatGroup({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('kl-stats', className)}>{children}</div>;
}
