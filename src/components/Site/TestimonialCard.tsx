import { cx } from '../../utils/cx';
import { Avatar } from '../Avatar/Avatar';
import './TestimonialCard.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export interface TestimonialCardProps {
  /** O depoimento, sem aspas (o cartão põe). */
  text: string;
  name: string;
  /** Linha abaixo do nome (ex.: "Cargo · Empresa"). */
  role?: string;
  /** URL da foto. Sem ela, as iniciais do `name`. */
  photo?: string;
  /** De 0 a 5 estrelas. Padrão: `5`; `0` esconde. */
  rating?: number;
  className?: string;
}

/** Depoimento de cliente: estrelas, citação e quem disse. */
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
