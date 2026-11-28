import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { useLinkSite } from './siteLink';
import './ContentCard.css';

export interface ContentCardProps {
  title: string;
  /**
   * `vertical` = mídia 16:9 no topo (grade de posts) · `featured` = mídia no topo e título grande ·
   * `horizontal` = mídia à esquerda (post em destaque) · `compact` = miniatura quadrada à esquerda ·
   * `row` = item de listagem, com um quadro à direita (`aside`).
   */
  format?: 'vertical' | 'accent' | 'horizontal' | 'compact' | 'row';
  summary?: ReactNode;
  /** Linha acima do título: `Badge`s, categoria, data. */
  tags?: ReactNode;
  /** Imagem (ou qualquer nó) do cartão. */
  media?: ReactNode;
  /** Linha miúda no fim (ex.: "Autor · 05/11/2026 · 6 min de leitura"). */
  footer?: ReactNode;
  /** `row`: quadro à direita (ex.: preço, quantidade). */
  aside?: ReactNode;
  /** O cartão inteiro vira um link (o do título, esticado: o leitor de tela lê só o título). */
  href?: string;
  /** Sem `href`: o cartão inteiro vira um botão. */
  onClick?: () => void;
  /** Nível do título. Padrão: `3`. */
  level?: 2 | 3 | 4;
  className?: string;
}

/** Cartão de post, notícia, produto ou pessoa do site, em cinco formatos. */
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
