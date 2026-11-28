import { cx } from '../../utils/cx';
import { Avatar } from '../Avatar/Avatar';
import './TestimonialCard.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export interface TestimonialCardProps {
  /** The testimonial, without quotes (the card adds them). */
  text: string;
  name: string;
  /** Line below the name (e.g. "Cargo · Empresa"). */
  role?: string;
  /** Photo URL. Without it, the `name` initials. */
  photo?: string;
  /** From 0 to 5 stars. Default: `5`; `0` hides it. */
  rating?: number;
  className?: string;
}

/** Customer testimonial: stars, quote and who said it. */
export function TestimonialCard({ text: texto, name: nome, role: cargo, photo: foto, rating: nota = 5, className }: TestimonialCardProps) {
  const t = useMessages();
  const estrelas = Math.max(0, Math.min(5, Math.round(nota)));
  return (
    <figure className={cx('kl-testimonial', className)}>
      {estrelas > 0 && (
        <div className="kl-testimonial-note" role="img" aria-label={interpolate(t.site.nota, { n: estrelas })}>
          {'★'.repeat(estrelas)}
          <span className="kl-testimonial-note-empty">{'★'.repeat(5 - estrelas)}</span>
        </div>
      )}
      <blockquote className="kl-testimonial-text">“{texto}”</blockquote>
      <figcaption className="kl-testimonial-author">
        <Avatar name={nome} photo={foto} size="2.5rem" />
        <span>
          <span className="kl-testimonial-name">{nome}</span>
          {cargo && <span className="kl-testimonial-role">{cargo}</span>}
        </span>
      </figcaption>
    </figure>
  );
}
