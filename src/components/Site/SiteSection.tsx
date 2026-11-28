import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import './SiteSection.css';

export interface SiteSectionProps {
  children: ReactNode;
  /** `default` = page background · `surface` = white strip with a line below · `dark` = navy strip. */
  background?: 'default' | 'surface' | 'dark';
  /** `narrow` = 55rem, for FAQ, text and centered forms. Default: `default` (the site width). */
  width?: 'default' | 'narrow';
  /** Space above and below. Default: `medium`. */
  spacing?: 'compact' | 'medium' | 'wide';
  /** Region name for screen readers (becomes a `<section>` with `aria-label`). */
  label?: string;
  className?: string;
}

/** Site strip with the content centered at the `--site-width` width. */
export function SiteSection({ children, background: fundo = 'default', width: largura = 'default', spacing: espaco = 'medium', label: rotulo, className }: SiteSectionProps) {
  return (
    <section className={cx('kl-site-section', `kl-site-section--${fundo}`, `kl-site-section--${espaco}`, largura === 'narrow' && 'kl-site-section--narrow', className)} aria-label={rotulo}>
      <div className="kl-site-section-in">{children}</div>
    </section>
  );
}
