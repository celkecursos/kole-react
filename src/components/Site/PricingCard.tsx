import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import './PricingCard.css';
import { useMessages } from '../../i18n/context';

export interface PricingCardProps {
  name: string;
  description?: string;
  /** Preço já formatado, sem a moeda (ex.: "99"). */
  price: string;
  /** Padrão: "R$". */
  currency?: string;
  /** Depois do preço (ex.: "/mês"). */
  period?: string;
  /** O que o plano inclui. */
  items: string[];
  /** Plano recomendado: cartão marinho e selo no alto. */
  featured?: boolean;
  /** Texto do selo do `featured`. Padrão: "Mais escolhido". */
  accentLabel?: string;
  /** Botão no pé do cartão (ex.: `<Button block …>`). */
  action?: ReactNode;
  className?: string;
}

/** Cartão de plano ou preço: nome, valor, lista do que inclui e o botão de contratar. */
export function PricingCard({ name: nome, description: descricao, price: preco, currency: moeda = 'R$', period: periodo, items: itens, featured: destaque, accentLabel: rotuloDestaqueProp, action: acao, className }: PricingCardProps) {
  const t = useMessages();
  const rotuloDestaque = rotuloDestaqueProp ?? t.site.maisEscolhido;
  return (
    <article className={cx('kl-pricing', destaque && 'kl-pricing--accent', className)}>
      {destaque && <span className="kl-pricing-badge">{rotuloDestaque}</span>}
      <div>
        <h3 className="kl-pricing-name">{nome}</h3>
        {descricao && <p className="kl-pricing-desc">{descricao}</p>}
      </div>
      <div className="kl-pricing-price">
        <span className="kl-pricing-currency">{moeda}</span>
        <span className="kl-pricing-value">{preco}</span>
        {periodo && <span className="kl-pricing-period">{periodo}</span>}
      </div>
      <ul className="kl-pricing-items">
        {itens.map((i) => (
          <li key={i}>
            <Icon icon="check" className="kl-pricing-check" />
            <span>{i}</span>
          </li>
        ))}
      </ul>
      {acao && <div className="kl-pricing-action">{acao}</div>}
    </article>
  );
}
