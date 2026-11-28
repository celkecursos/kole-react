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
export function Quote({ children, author: autor, source: fonte, color: cor = 'primary', appearance: aparencia = 'simple', align: alinhamento = 'start', icon: icone = 'info', className }: QuoteProps) {
  const t = useMessages();
  return (
    <figure
      className={cx(
        'kl-quote',
        cor !== 'primary' && `kl-quote--${cor}`,
        `kl-quote--${aparencia}`,
        alinhamento !== 'start' && `kl-quote--${alinhamento}`,
        className,
      )}
    >
      {aparencia === 'card' && <Icon icon={icone} className="kl-quote-icon" />}
      <blockquote className="kl-quote-text">{children}</blockquote>
      {(autor || fonte) && (
        <figcaption className="kl-quote-author">
          — {autor}
          {fonte && <> {autor && `${t.citacao.em} `}<cite>{fonte}</cite></>}
        </figcaption>
      )}
    </figure>
  );
}
