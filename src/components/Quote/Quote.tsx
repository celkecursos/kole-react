import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import './Quote.css';
import { useMessages } from '../../i18n/context';

export type QuoteColor = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'accent' | 'dark';

export interface QuoteProps {
  /** The quoted text. */
  children: ReactNode;
  /** Who said it. */
  author?: ReactNode;
  /** Where it came from (book, speech…), in italics after the author. */
  source?: ReactNode;
  color?: QuoteColor;
  /** `simple` = side stripe · `card` = light background of the color, icon and quotes. */
  appearance?: 'simple' | 'card';
  align?: 'start' | 'center' | 'end';
  /** Icon in the card's corner (only with the `card` appearance). */
  icon?: IconProp;
  className?: string;
}

/** Quote (blockquote) with author and source. */
export function Quote({ children, author, source, color: color = 'primary', appearance: appearance = 'simple', align: align = 'start', icon: icon = 'info', className }: QuoteProps) {
  const t = useMessages();
  return (
    <figure
      className={cx(
        'kl-quote',
        color !== 'primary' && `kl-quote--${color}`,
        `kl-quote--${appearance}`,
        align !== 'start' && `kl-quote--${align}`,
        className,
      )}
    >
      {appearance === 'card' && <Icon icon={icon} className="kl-quote-icon" />}
      <blockquote className="kl-quote-text">{children}</blockquote>
      {(author || source) && (
        <figcaption className="kl-quote-author">
          — {author}
          {source && <> {author && `${t.quote.in} `}<cite>{source}</cite></>}
        </figcaption>
      )}
    </figure>
  );
}
