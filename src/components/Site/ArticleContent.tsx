import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import './ArticleContent.css';

export interface ArticleContentProps {
  /** HTML comum do texto: `p`, `h2`, `h3`, `ul`, `ol`, `blockquote`, `a`, `img`, `figure`. */
  children: ReactNode;
  className?: string;
}

/**
 * Área de leitura de posts e páginas de texto (termos, privacidade): largura de
 * cerca de 70 caracteres e o estilo dos elementos comuns. Markdown convertido em
 * HTML pelo app deve chegar já sanitizado.
 */
export function ArticleContent({ children, className }: ArticleContentProps) {
  return <div className={cx('kl-article', className)}>{children}</div>;
}
