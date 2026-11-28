import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import './HeroSection.css';

export interface HeroSectionProps {
  /** Título principal (vira o `<h1>` da página). */
  title: string;
  /** Trecho do título pintado em laranja (ex.: "melhor preço"). */
  highlight?: string;
  /** Acima de tudo (ex.: uma `Breadcrumb` nas páginas internas). */
  top?: ReactNode;
  /** Selo acima do título (ex.: "Atualizado hoje"). */
  eyebrowBadge?: ReactNode;
  /** Texto curto acima do título, em maiúsculas (alternativa ao selo). */
  eyebrow?: string;
  description?: ReactNode;
  /** Abaixo do texto: normalmente um `SearchInput appearance="accent"` ou botões. */
  children?: ReactNode;
  /** `dark` (padrão) = faixa marinha com coluna à direita · `light` = fundo claro, texto centralizado e `media` embaixo. */
  appearance?: 'dark' | 'light';
  /** Coluna da direita, no `dark` (ex.: imagem do produto). */
  aside?: ReactNode;
  /** Imagem larga abaixo do texto, no `light` (cantos de cima arredondados, encostada na borda de baixo). */
  media?: ReactNode;
  /** Nível do título. Padrão: `1`. */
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

/** Faixa marinha de abertura (hero): selo, título com realce, texto, busca e uma coluna livre. */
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
