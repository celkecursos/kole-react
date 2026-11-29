import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import { AvatarGroup, type AvatarPerson } from '../Avatar/AvatarGroup';
import { Progress } from '../Progress/Progress';
import { Tag, DueBadge, PriorityBadge } from './Parts';
import type { SubtaskCount, KanbanColor, KanbanTag, Priority } from './types';
import './Parts.css';
import './KanbanCard.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { interpolate, pluralize } from '../../i18n/languages';

export interface KanbanCardProps {
  title: string;
  /** Summary in up to two lines. */
  description?: string;
  /** Top image: a URL or a ready element. */
  cover?: string | ReactNode;
  tags?: KanbanTag[];
  priority?: Priority;
  /** Due date (`Date` or `AAAA-MM-DD`). */
  dueDate?: Date | string;
  /** Done: the deadline turns green, without "Atrasado". */
  done?: boolean;
  subtasks?: SubtaskCount;
  attachments?: number;
  comments?: number;
  assignees?: AvatarPerson[];
  /** Colored stripe on the left edge. */
  color?: KanbanColor;
  /** Free space below the title (e.g. a deal's value and company in a CRM). */
  extra?: ReactNode;
  /** Drag button, received from `Kanban`/`DragBoard`. */
  handle?: ReactNode;
  /** Buttons in the top corner (e.g. a `DropdownMenu` of actions). */
  actions?: ReactNode;
  /** Clicking the card (or Enter on the title) opens the details. */
  onOpen?: () => void;
  /** "Today" reference for the deadline (default: now). */
  now?: Date;
  className?: string;
}

/** Kanban card: cover, tags, title, priority, due date, subtasks, counters and assignees. */
export function KanbanCard({
  title,
  description,
  cover,
  tags,
  priority,
  dueDate: due,
  done: done = false,
  subtasks,
  attachments,
  comments,
  assignees,
  color,
  extra,
  handle,
  actions,
  onOpen,
  now,
  className,
}: KanbanCardProps) {
  const t = useMessages();
  const language = useLanguage();
  const hasTools = !!(handle || actions);
  const hasFooter = !!(priority || due || attachments || comments || assignees?.length);
  return (
    <article
      className={cx('kl-kanban-card', color && `kl-kanban-card--color kl-kanban-color--${color}`, onOpen && 'kl-kanban-card--clickable', done && 'is-done', className)}
    >
      {cover && (
        // the cover also opens the detail on click (the accessible button is the title)
        <div className="kl-kanban-card-cover" onClick={onOpen}>{typeof cover === 'string' ? <img src={cover} alt="" loading="lazy" /> : cover}</div>
      )}
      <div className={cx('kl-kanban-card-body', hasTools && 'kl-kanban-card-body--tool')}>
        {tags && tags.length > 0 && (
          <div className="kl-kanban-card-tags">
            {tags.map((e) => (
              <Tag key={e.label} label={e.label} color={e.color} />
            ))}
          </div>
        )}
        <h4 className="kl-kanban-card-title">
          {onOpen ? (
            <button type="button" className="kl-kanban-card-open" onClick={onOpen}>
              {title}
            </button>
          ) : (
            title
          )}
        </h4>
        {description && <p className="kl-kanban-card-desc">{description}</p>}
        {extra && <div className="kl-kanban-card-extra">{extra}</div>}
        {subtasks && subtasks.total > 0 && (
          <div className="kl-kanban-card-sub" title={interpolate(t.kanban.subtasksDone, { done: subtasks.done, total: subtasks.total })}>
            <span className="kl-kanban-card-sub-num">
              <Icon icon="list-checks" />
              <span aria-hidden="true">
                {subtasks.done}/{subtasks.total}
              </span>
              <span className="kl-sr">
                {interpolate(t.kanban.subtasksDone, { done: subtasks.done, total: subtasks.total })}
              </span>
            </span>
            <Progress
              value={subtasks.done}
              max={subtasks.total}
              height="xs"
              color={subtasks.done >= subtasks.total ? 'success' : 'primary'}
              label={t.kanban.subtasks}
            />
          </div>
        )}
        {hasFooter && (
          <div className="kl-kanban-card-footer">
            {priority && <PriorityBadge priority={priority} />}
            {due && <DueBadge dueDate={due} done={done} now={now} />}
            {!!attachments && (
              <span className="kl-kanban-card-cont" title={pluralize(language, attachments, t.kanban.attachmentCount)}>
                <Icon icon="paperclip" />
                <span aria-hidden="true">{attachments}</span>
                <span className="kl-sr">{pluralize(language, attachments, t.kanban.attachmentCount)}</span>
              </span>
            )}
            {!!comments && (
              <span className="kl-kanban-card-cont" title={pluralize(language, comments, t.kanban.commentCount)}>
                <Icon icon="message-square" />
                <span aria-hidden="true">{comments}</span>
                <span className="kl-sr">{pluralize(language, comments, t.kanban.commentCount)}</span>
              </span>
            )}
            {assignees && assignees.length > 0 && <AvatarGroup people={assignees} className="kl-kanban-card-people" size="1.5rem" />}
          </div>
        )}
        {hasTools && (
          <div className="kl-kanban-card-tool">
            {actions}
            {handle}
          </div>
        )}
      </div>
    </article>
  );
}
