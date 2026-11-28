import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import './Quote.css';
import { useMessages } from '../../i18n/context';

export type QuoteColor = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'accent' | 'dark';

export interface QuoteProps {
  /** O texto citado. */
  children: ReactNode;
  /** Quem disse. */
  author?: ReactNode;
  /** De onde veio (livro, discurso…), em itálico depois do autor. */
  source?: ReactNode;
  color?: QuoteColor;
  /** `simple` = filete na lateral · `card` = fundo claro da cor, ícone e aspas. */
  appearance?: 'simple' | 'card';
  align?: 'start' | 'center' | 'end';
  /** Ícone no canto do cartão (só na aparência `card`). */
  icon?: IconProp;
  className?: string;
}

/** Citação (blockquote) com autor e fonte. */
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
