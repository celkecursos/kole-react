import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { useLinkSite } from './siteLink';
import './ContentCard.css';

export interface ContentCardProps {
  title: string;
  /**
   * `vertical` = 16:9 media on top (post grid) · `featured` = media on top and a large title · `horizontal` =
   * media on the left (featured post) · `compact` = square thumbnail on the left · `row` = listing item, with
   * a box on the right (`aside`).
   */
  format?: 'vertical' | 'accent' | 'horizontal' | 'compact' | 'row';
  summary?: ReactNode;
  /** Line above the title: `Badge`s, category, date. */
  tags?: ReactNode;
  /** The card's image (or any node). */
  media?: ReactNode;
  /** Small line at the end (e.g. "Autor · 05/11/2026 · 6 min de leitura"). */
  footer?: ReactNode;
  /** `row`: box on the right (e.g. price, quantity). */
  aside?: ReactNode;
  /** The whole card becomes a link (the title's, stretched: the screen reader reads only the title). */
  href?: string;
  /** Without `href`: the whole card becomes a button. */
  onClick?: () => void;
  /** Heading level. Default: `3`. */
  level?: 2 | 3 | 4;
  className?: string;
}

/** Site card for a post, news item, product or person, in five formats. */
export function ContentCard({ title: titulo, format: formato = 'vertical', summary: resumo, tags: etiquetas, media: midia, footer: rodape, aside: lateral, href, onClick: aoClicar, level: nivel = 3, className }: ContentCardProps) {
  const link = useLinkSite();
  const Titulo = `h${nivel}` as 'h2' | 'h3' | 'h4';
  const acionavel = !!href || !!aoClicar;
  const textoTitulo = href ? (
    link(href, titulo, 'kl-content-card-link', { onClick: aoClicar })
  ) : aoClicar ? (
    <button type="button" className="kl-content-card-link" onClick={aoClicar}>
      {titulo}
    </button>
  ) : (
    titulo
  );
  return (
    <article className={cx('kl-content-card', `kl-content-card--${formato}`, acionavel && 'kl-content-card--actionable', className)}>
      {midia && <div className="kl-content-card-media">{midia}</div>}
      <div className="kl-content-card-body">
        {etiquetas && <div className="kl-content-card-tags">{etiquetas}</div>}
        <Titulo className="kl-content-card-title">{textoTitulo}</Titulo>
        {resumo && <p className="kl-content-card-summary">{resumo}</p>}
        {rodape && <div className="kl-content-card-footer">{rodape}</div>}
      </div>
      {lateral && formato === 'row' && <div className="kl-content-card-side">{lateral}</div>}
    </article>
  );
}
