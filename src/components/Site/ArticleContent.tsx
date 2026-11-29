import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import './ArticleContent.css';

export interface ArticleContentProps {
  /** Plain HTML for the text: `p`, `h2`, `h3`, `ul`, `ol`, `blockquote`, `a`, `img`, `figure`. */
  children: ReactNode;
  className?: string;
}

/**
 * Reading area for posts and text pages (terms, privacy): a width of
 * about 70 characters and the style of common elements. Markdown converted to
 * HTML by the app must arrive already sanitized.
 */
export function ArticleContent({ children, className }: ArticleContentProps) {
  return <div className={cx('kl-article', className)}>{children}</div>;
}
