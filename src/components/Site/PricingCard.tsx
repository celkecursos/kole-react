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
export function PricingCard({ name, description, price, currency: currency = 'R$', period, items, featured: accent, accentLabel: featuredLabelProp, action, className }: PricingCardProps) {
  const t = useMessages();
  const accentLabel = featuredLabelProp ?? t.site.mostPopular;
  return (
    <article className={cx('kl-pricing', accent && 'kl-pricing--accent', className)}>
      {accent && <span className="kl-pricing-badge">{accentLabel}</span>}
      <div>
        <h3 className="kl-pricing-name">{name}</h3>
        {description && <p className="kl-pricing-desc">{description}</p>}
      </div>
      <div className="kl-pricing-price">
        <span className="kl-pricing-currency">{currency}</span>
        <span className="kl-pricing-value">{price}</span>
        {period && <span className="kl-pricing-period">{period}</span>}
      </div>
      <ul className="kl-pricing-items">
        {items.map((i) => (
          <li key={i}>
            <Icon icon="check" className="kl-pricing-check" />
            <span>{i}</span>
          </li>
        ))}
      </ul>
      {action && <div className="kl-pricing-action">{action}</div>}
    </article>
  );
}
