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
  /** The card's image (or any node). In `row`, a 16:9 photo on the left of the text. */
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
export function ContentCard({ title, format = 'vertical', summary, tags, media, footer, aside: side, href, onClick, level = 3, className }: ContentCardProps) {
  const link = useLinkSite();
  const Title = `h${level}` as 'h2' | 'h3' | 'h4';
  const actionable = !!href || !!onClick;
  const titleText = href ? (
    link(href, title, 'kl-content-card-link', { onClick })
  ) : onClick ? (
    <button type="button" className="kl-content-card-link" onClick={onClick}>
      {title}
    </button>
  ) : (
    title
  );
  return (
    <article className={cx('kl-content-card', `kl-content-card--${format}`, actionable && 'kl-content-card--actionable', className)}>
      {media && <div className="kl-content-card-media">{media}</div>}
      <div className="kl-content-card-body">
        {tags && <div className="kl-content-card-tags">{tags}</div>}
        <Title className="kl-content-card-title">{titleText}</Title>
        {summary && <p className="kl-content-card-summary">{summary}</p>}
        {footer && <div className="kl-content-card-footer">{footer}</div>}
      </div>
      {side && format === 'row' && <div className="kl-content-card-side">{side}</div>}
    </article>
  );
}
