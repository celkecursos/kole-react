import { useId, useState, type MouseEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconName } from '../../utils/Icon';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';
import { Tooltip } from '../Tooltip/Tooltip';
import './Course.css';

export interface Lesson {
  id: string;
  title: string;
  /** Length already formatted (`12 min`, `8:30`). */
  duration?: string;
  watched?: boolean;
  /** Address of the lesson (a link); without it, `onSelect` is called. */
  href?: string;
  /** Small text at the end of the line (e.g. "Grátis", "Novo", "3×"). */
  tag?: ReactNode;
  /** A button of its own at the end of the line (e.g. reset the lesson's views). */
  action?: LessonAction;
}

export interface LessonAction {
  /** Accessible name and tooltip (the button shows only the icon). */
  label: string;
  icon: IconName;
  onClick: (lesson: Lesson) => void;
  /** Red on hover (removes or resets something). */
  destructive?: boolean;
}

export interface LessonModule {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface LessonListProps {
  modules: LessonModule[];
  /** Lesson being watched: highlighted, and its module opens. */
  current?: string;
  /** Lesson clicked (with `href`, it fires too, before the link). */
  onSelect?: (lesson: Lesson, e: MouseEvent) => void;
  /** Shows the button that marks/unmarks a lesson as watched. */
  onToggleWatched?: (lesson: Lesson, watched: boolean) => void;
  /** Which modules start open: the current lesson's (default), all or none. */
  defaultOpen?: 'current' | 'all' | 'none';
  /** Accessible name of the list. Default: "Aulas do curso". */
  label?: string;
  className?: string;
}

/** The lessons of a course by module: watched, current and pending, with the module's progress. */
export function LessonList({ modules, current, onSelect, onToggleWatched, defaultOpen = 'current', label, className }: LessonListProps) {
  const t = useMessages().lessonList;
  const baseId = useId();
  const [open, setOpen] = useState<Set<string>>(() => {
    if (defaultOpen === 'all') return new Set(modules.map((m) => m.id));
    if (defaultOpen === 'none') return new Set();
    const withCurrent = modules.find((m) => m.lessons.some((l) => l.id === current));
    return new Set(withCurrent ? [withCurrent.id] : modules.slice(0, 1).map((m) => m.id));
  });
  const toggle = (id: string) =>
    setOpen((o) => {
      const next = new Set(o);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  let number = 0;

  return (
    <nav className={cx('kl-lessons', className)} aria-label={label ?? t.label}>
      {modules.map((m) => {
        const done = m.lessons.filter((l) => l.watched).length;
        const isOpen = open.has(m.id);
        const panelId = `${baseId}-${m.id}`;
        const first = number;
        number += m.lessons.length;
        return (
          <section key={m.id} className={cx('kl-lessons-module', isOpen && 'is-open')}>
            <h3 className="kl-lessons-module-head">
              <button type="button" aria-expanded={isOpen} aria-controls={panelId} onClick={() => toggle(m.id)}>
                <span className="kl-lessons-module-text">
                  <span className="kl-lessons-module-title">{m.title}</span>
                  <span className="kl-lessons-module-progress">{interpolate(t.moduleProgress, { done, total: m.lessons.length })}</span>
                </span>
                <Icon icon="chevron-down" className="kl-lessons-chevron" />
              </button>
            </h3>
            <ol className="kl-lessons-list" id={panelId} hidden={!isOpen}>
              {m.lessons.map((l, i) => {
                const isCurrent = l.id === current;
                const content = (
                  <>
                    <span className={cx('kl-lessons-mark', l.watched && 'is-watched', isCurrent && 'is-current')} aria-hidden="true">
                      {isCurrent ? <Icon icon="play" /> : l.watched ? <Icon icon="check" /> : first + i + 1}
                    </span>
                    <span className="kl-lessons-text">
                      <span className="kl-lessons-title">{l.title}</span>
                      {isCurrent ? (
                        <span className="kl-lessons-now">{t.current}</span>
                      ) : (
                        l.watched && <span className="kl-sr">{t.watched}</span>
                      )}
                    </span>
                    {l.tag && <span className="kl-lessons-tag">{l.tag}</span>}
                    {l.duration && <span className="kl-lessons-duration">{l.duration}</span>}
                  </>
                );
                return (
                  <li key={l.id} className={cx('kl-lessons-item', isCurrent && 'is-current')}>
                    {l.href ? (
                      <a className="kl-lessons-link" href={l.href} aria-current={isCurrent ? 'step' : undefined} onClick={(e) => onSelect?.(l, e)}>
                        {content}
                      </a>
                    ) : (
                      <button type="button" className="kl-lessons-link" aria-current={isCurrent ? 'step' : undefined} onClick={(e) => onSelect?.(l, e)}>
                        {content}
                      </button>
                    )}
                    {onToggleWatched && (
                      <button
                        type="button"
                        className={cx('kl-lessons-toggle', l.watched && 'is-on')}
                        aria-pressed={!!l.watched}
                        aria-label={interpolate(l.watched ? t.markNotWatched : t.markWatched, { title: l.title })}
                        onClick={() => onToggleWatched(l, !l.watched)}
                      >
                        <Icon icon="circle-check" />
                      </button>
                    )}
                    {l.action && (
                      <Tooltip text={l.action.label}>
                        <button
                          type="button"
                          className={cx('kl-lessons-toggle', 'kl-lessons-action', l.action.destructive && 'is-destructive')}
                          aria-label={l.action.label}
                          onClick={() => l.action?.onClick(l)}
                        >
                          <Icon icon={l.action.icon} />
                        </button>
                      </Tooltip>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </nav>
  );
}
