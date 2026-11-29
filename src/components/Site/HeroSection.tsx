import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import './HeroSection.css';

export interface HeroSectionProps {
  /** Main title (becomes the page's `<h1>`). */
  title: string;
  /** Part of the title painted orange (e.g. "melhor preço"). */
  highlight?: string;
  /** Above everything (e.g. a `Breadcrumb` on inner pages). */
  top?: ReactNode;
  /** Badge above the title (e.g. "Atualizado hoje"). */
  eyebrowBadge?: ReactNode;
  /** Short uppercase text above the title (an alternative to the badge). */
  eyebrow?: string;
  description?: ReactNode;
  /** Below the text: usually a `SearchInput appearance="accent"` or buttons. */
  children?: ReactNode;
  /** `dark` (default) = navy strip with a column on the right · `light` = light background, centered text and `media` below. */
  appearance?: 'dark' | 'light';
  /** Right column, in `dark` (e.g. product image). */
  aside?: ReactNode;
  /** Wide image below the text, in `light` (top corners rounded, touching the bottom edge). */
  media?: ReactNode;
  /** Heading level. Default: `1`. */
  level?: 1 | 2;
  className?: string;
}

function withHighlight(title: string, highlight?: string): ReactNode {
  const i = highlight ? title.indexOf(highlight) : -1;
  if (!highlight || i < 0) return title;
  return (
    <>
      {title.slice(0, i)}
      <span className="kl-hero-highlight">{highlight}</span>
      {title.slice(i + highlight.length)}
    </>
  );
}

/** Navy opening strip (hero): badge, title with highlight, text, search and a free column. */
export function HeroSection({ top, title, highlight, eyebrowBadge: badge, eyebrow, description, children, appearance: appearance = 'dark', aside: side, media, level: level = 1, className }: HeroSectionProps) {
  const Title = level === 1 ? 'h1' : 'h2';
  const light = appearance === 'light';
  return (
    <section className={cx('kl-hero', light && 'kl-hero--light', className)}>
      <div className="kl-hero-glow" aria-hidden="true" />
      <div className={cx('kl-hero-in', !light && !!side && 'kl-hero-in--side')}>
        <div className="kl-hero-text">
          {top}
          {badge && (
            <div className="kl-hero-badge">
              <span className="kl-hero-badge-dot" aria-hidden="true" />
              {badge}
            </div>
          )}
          {eyebrow && <div className="kl-hero-over">{eyebrow}</div>}
          <Title className="kl-hero-title">{withHighlight(title, highlight)}</Title>
          {description && <p className="kl-hero-desc">{description}</p>}
          {children}
        </div>
        {!light && side && <div className="kl-hero-side">{side}</div>}
      </div>
      {light && media && <div className="kl-hero-media">{media}</div>}
    </section>
  );
}
