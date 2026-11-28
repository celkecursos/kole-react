import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import './PricingCard.css';
import { useMessages } from '../../i18n/context';

export interface PricingCardProps {
  name: string;
  description?: string;
  /** Price already formatted, without the currency (e.g. "99"). */
  price: string;
  /** Default: "R$". */
  currency?: string;
  /** After the price (e.g. "/mês"). */
  period?: string;
  /** What the plan includes. */
  items: string[];
  /** Recommended plan: navy card and a badge on top. */
  featured?: boolean;
  /** Text of the `featured` badge. Default: "Mais escolhido". */
  accentLabel?: string;
  /** Button at the bottom of the card (e.g. `<Button block …>`). */
  action?: ReactNode;
  className?: string;
}

/** Plan or price card: name, price, list of what's included and the sign-up button. */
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
