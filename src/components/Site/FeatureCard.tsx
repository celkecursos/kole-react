import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import './FeatureCard.css';

export interface FeatureCardProps {
  title: ReactNode;
  /** Texto de apoio. */
  children?: ReactNode;
  /** Ícone num quadrado azul-claro. */
  icon?: IconProp;
  /** No lugar do ícone, um número em laranja (ex.: "01" nos valores da empresa). */
  number?: string;
  /** Texto miúdo acima do título (ex.: "Telefone" no cartão de contato). */
  eyebrow?: string;
  /** Abaixo do texto (ex.: um link "Saiba mais →"). */
  action?: ReactNode;
  /** `vertical` = ícone em cima · `horizontal` = ícone à esquerda. */
  format?: 'vertical' | 'horizontal';
  /** Nível do título. Padrão: `3`. */
  level?: 2 | 3 | 4;
  className?: string;
}

/** Cartão de diferencial, serviço, valor ou canal de contato: ícone (ou número), título e texto. */
export function FeatureCard({ title: titulo, children, icon: icone, number: numero, eyebrow: sobretitulo, action: acao, format: formato = 'vertical', level: nivel = 3, className }: FeatureCardProps) {
  const Titulo = `h${nivel}` as 'h2' | 'h3' | 'h4';
  return (
    <article className={cx('kl-feature', `kl-feature--${formato}`, className)}>
      {icone ? (
        <span className="kl-feature-icon" aria-hidden="true">
          <Icon icon={icone} />
        </span>
      ) : numero ? (
        <span className="kl-feature-num" aria-hidden="true">
          {numero}
        </span>
      ) : null}
      <div className="kl-feature-text">
        {sobretitulo && <div className="kl-feature-over">{sobretitulo}</div>}
        <Titulo className="kl-feature-title">{titulo}</Titulo>
        {children && <div className="kl-feature-desc">{children}</div>}
        {acao && <div className="kl-feature-action">{acao}</div>}
      </div>
    </article>
  );
}
