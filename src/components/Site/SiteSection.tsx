import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import './SiteSection.css';

export interface SiteSectionProps {
  children: ReactNode;
  /** `default` = fundo da página · `surface` = faixa branca com linha embaixo · `dark` = faixa marinha. */
  background?: 'default' | 'surface' | 'dark';
  /** `narrow` = 55rem, para FAQ, texto e formulários centralizados. Padrão: `default` (largura do site). */
  width?: 'default' | 'narrow';
  /** Espaço acima e abaixo. Padrão: `medium`. */
  spacing?: 'compact' | 'medium' | 'wide';
  /** Nome da região para leitor de tela (vira um `<section>` com `aria-label`). */
  label?: string;
  className?: string;
}

/** Faixa do site com o conteúdo centralizado na largura `--site-width`. */
export function SiteSection({ children, background: fundo = 'default', width: largura = 'default', spacing: espaco = 'medium', label: rotulo, className }: SiteSectionProps) {
  return (
    <section className={cx('kl-site-section', `kl-site-section--${fundo}`, `kl-site-section--${espaco}`, largura === 'narrow' && 'kl-site-section--narrow', className)} aria-label={rotulo}>
      <div className="kl-site-section-in">{children}</div>
    </section>
  );
}
