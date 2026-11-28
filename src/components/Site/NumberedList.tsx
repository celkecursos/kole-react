import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { useLinkSite } from './siteLink';
import './NumberedList.css';

export interface NumberedListItem {
  /** Item key (default: the title). */
  id?: string;
  title: string;
  /** Small line below (e.g. date, quantity). */
  detail?: ReactNode;
  /** Text below the title, at reading size (e.g. "Como funciona" steps). */
  description?: ReactNode;
  href?: string;
}

export interface NumberedListProps {
  items: NumberedListItem[];
  /** `default` = large numbers (weekly ranking) · `compact` = for side columns. */
  size?: 'default' | 'compact';
  /** List name for screen readers. */
  label?: string;
  className?: string;
}

/** Numbered list (01, 02…) with orange numbers: most read, ranking, steps of a process. */
export function NumberedList({ items: itens, size: tamanho = 'default', label: rotulo, className }: NumberedListProps) {
  const link = useLinkSite();
  return (
    <ol className={cx('kl-numbered-list', `kl-numbered-list--${tamanho}`, className)} aria-label={rotulo}>
      {itens.map((item, i) => (
        <li key={item.id ?? item.title} className="kl-numbered-list-item">
          <span className="kl-numbered-list-n" aria-hidden="true">
            {tamanho === 'compact' ? i + 1 : String(i + 1).padStart(2, '0')}
          </span>
          <span className="kl-numbered-list-text">
            {item.href ? link(item.href, item.title, 'kl-numbered-list-title kl-numbered-list-title--link') : <span className="kl-numbered-list-title">{item.title}</span>}
            {item.description && <span className="kl-numbered-list-desc">{item.description}</span>}
            {item.detail && <span className="kl-numbered-list-detail">{item.detail}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}
