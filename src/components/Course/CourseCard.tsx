import type { MouseEvent, ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';
import { Badge, type BadgeColor } from '../Badge/Badge';
import { Progress } from '../Progress/Progress';
import './Course.css';

export interface CourseCardProps {
  title: string;
  /** Line above the title (class, instructor, category). */
  subtitle?: string;
  /** Cover image; without it, a tile with the title's initials. */
  image?: string;
  /** Badge over the cover (e.g. "Gratuito", "Aguardando pagamento"). */
  badge?: { label: string; color?: BadgeColor };
  /** Lessons watched: shows the bar and changes the button to "Continuar" / "Concluído". */
  progress?: { done: number; total: number };
  /** Where the button goes. */
  href?: string;
  /** Button click (also with `href`: e.g. a client-side router). */
  onOpen?: (e: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void;
  /** Button text. Default: "Ver aulas", "Continuar" when started or "Concluído". */
  actionLabel?: string;
  /** Small menu over the cover (archive, unarchive…), e.g. a `DropdownMenu` with an icon. */
  actions?: ReactNode;
  /** Course no longer available: the card is faded and the button turns secondary. */
  muted?: boolean;
  className?: string;
}

const initials = (title: string) =>
  title
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || title.slice(0, 2).toUpperCase();

/** A course of the student area: cover, title, progress of the lessons and the button to watch. */
export function CourseCard({ title, subtitle, image, badge, progress, href, onOpen, actionLabel, actions, muted, className }: CourseCardProps) {
  const t = useMessages().courseCard;
  const done = progress ? Math.min(progress.done, progress.total) : 0;
  const total = progress?.total ?? 0;
  const completed = !!progress && total > 0 && done >= total;
  const started = !!progress && done > 0;
  const label = actionLabel ?? (completed ? t.completed : started ? t.continue : t.open);
  const button = (
    <>
      <Icon icon={completed ? 'circle-check' : 'play'} />
      {label}
    </>
  );
  const buttonClass = cx('kl-btn', 'kl-btn--block', muted || completed ? 'kl-btn--outline kl-btn--secondary' : 'kl-btn--solid');
  return (
    <article className={cx('kl-course-card', muted && 'is-muted', className)}>
      <div className="kl-course-card-media">
        {image ? <img src={image} alt="" loading="lazy" /> : <span className="kl-course-card-tile" aria-hidden="true">{initials(title)}</span>}
        {badge && <Badge className="kl-course-card-badge" color={badge.color ?? 'primary'} appearance="solid" format="pill" label={badge.label} />}
        {actions && <div className="kl-course-card-actions">{actions}</div>}
      </div>
      <div className="kl-course-card-body">
        {subtitle && <p className="kl-course-card-subtitle">{subtitle}</p>}
        <h3 className="kl-course-card-title">{title}</h3>
        {progress && (
          <div className="kl-course-card-progress">
            <Progress value={total ? (done / total) * 100 : 0} height="xs" color={completed ? 'success' : 'primary'} label={interpolate(t.progress, { done, total })} />
            <span>{interpolate(t.progress, { done, total })}</span>
          </div>
        )}
        {href ? (
          <a className={buttonClass} href={href} onClick={onOpen}>
            {button}
          </a>
        ) : (
          <button type="button" className={buttonClass} onClick={onOpen}>
            {button}
          </button>
        )}
      </div>
    </article>
  );
}
