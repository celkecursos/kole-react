import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { useLinkSite } from './siteLink';
import './NumberedList.css';

export interface NumberedListItem {
  /** Chave do item (padrão: o título). */
  id?: string;
  title: string;
  /** Linha miúda abaixo (ex.: data, quantidade). */
  detail?: ReactNode;
  /** Texto abaixo do título, em tamanho de leitura (ex.: passos de "Como funciona"). */
  description?: ReactNode;
  href?: string;
}

export interface NumberedListProps {
  items: NumberedListItem[];
  /** `default` = números grandes (ranking da semana) · `compact` = para colunas laterais. */
  size?: 'default' | 'compact';
  /** Nome da lista para leitor de tela. */
  label?: string;
  className?: string;
}

/** Lista numerada (01, 02…) com os números em laranja: mais lidos, ranking, passos de um processo. */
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
