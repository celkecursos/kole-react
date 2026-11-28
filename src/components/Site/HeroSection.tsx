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

function comRealce(titulo: string, realce?: string): ReactNode {
  const i = realce ? titulo.indexOf(realce) : -1;
  if (!realce || i < 0) return titulo;
  return (
    <>
      {titulo.slice(0, i)}
      <span className="kl-hero-highlight">{realce}</span>
      {titulo.slice(i + realce.length)}
    </>
  );
}

/** Navy opening strip (hero): badge, title with highlight, text, search and a free column. */
export function HeroSection({ top: topo, title: titulo, highlight: realce, eyebrowBadge: selo, eyebrow: sobretitulo, description: descricao, children, appearance: aparencia = 'dark', aside: lateral, media: midia, level: nivel = 1, className }: HeroSectionProps) {
  const Titulo = nivel === 1 ? 'h1' : 'h2';
  const claro = aparencia === 'light';
  return (
    <section className={cx('kl-hero', claro && 'kl-hero--light', className)}>
      <div className="kl-hero-glow" aria-hidden="true" />
      <div className={cx('kl-hero-in', !claro && !!lateral && 'kl-hero-in--side')}>
        <div className="kl-hero-text">
          {topo}
          {selo && (
            <div className="kl-hero-badge">
              <span className="kl-hero-badge-dot" aria-hidden="true" />
              {selo}
            </div>
          )}
          {sobretitulo && <div className="kl-hero-over">{sobretitulo}</div>}
          <Titulo className="kl-hero-title">{comRealce(titulo, realce)}</Titulo>
          {descricao && <p className="kl-hero-desc">{descricao}</p>}
          {children}
        </div>
        {!claro && lateral && <div className="kl-hero-side">{lateral}</div>}
      </div>
      {claro && midia && <div className="kl-hero-media">{midia}</div>}
    </section>
  );
}
