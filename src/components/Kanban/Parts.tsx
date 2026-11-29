import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import { shortDate, toDate, dueStatus } from '../../utils/time';
import { Badge, type BadgeColor } from '../Badge/Badge';
import { PRIORITY_KEY, PRIORITIES, type KanbanColor, type Priority } from './types';
import './Parts.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { dateFormat, interpolate } from '../../i18n/languages';

export interface PriorityBadgeProps {
  priority: Priority;
  /** Just the colored flag (the name is left for screen readers and the tooltip). */
  compact?: boolean;
  className?: string;
}

/** Flag with the priority level: low, medium, high or critical. */
export function PriorityBadge({ priority, compact: compact = false, className }: PriorityBadgeProps) {
  const t = useMessages();
  const p = { ...PRIORITIES[priority], rotulo: t.kanban[PRIORITY_KEY[priority]] };
  const text = interpolate(t.kanban.priority, { name: p.rotulo.toLowerCase() });
  if (compact)
    return (
      <span className={cx('kl-priority-icon', className)} data-color={p.severity} title={text}>
        <Icon icon="flag" />
        <span className="kl-sr">{text}</span>
      </span>
    );
  return (
    <span title={text} className={className}>
      <Badge color={p.severity} appearance="soft" format="pill" icon="flag">
        <span aria-hidden="true">{p.rotulo}</span>
        <span className="kl-sr">{text}</span>
      </Badge>
    </span>
  );
}

export interface DueBadgeProps {
  /** Due date (`Date` or `AAAA-MM-DD`). */
  dueDate: Date | string;
  /** Done: shows the date in green, without "Atrasado". */
  done?: boolean;
  /** Days before the due date when it becomes "em breve" (default: 2). */
  soonDays?: number;
  /** "Today" reference (default: now). */
  now?: Date;
  className?: string;
}

const DUE_COLOR: Record<string, BadgeColor> = { overdue: 'danger', today: 'warning', soon: 'warning', 'on-time': 'neutral' };

/** Due date colored by its status: overdue, today, soon or on time. */
export function DueBadge({ dueDate: due, done: done = false, soonDays, now: now = new Date(), className }: DueBadgeProps) {
  const t = useMessages();
  const language = useLanguage();
  const p = dueStatus(due, now, soonDays, language);
  // done: being late no longer matters, only the date stays
  const label = done ? shortDate(due, now, language) : p.label;
  const description = done ? interpolate(t.time.done, { date: dateFormat(language, { day: '2-digit', month: '2-digit', year: 'numeric' }).format(toDate(due)) }) : p.description;
  return (
    <span title={description} className={className}>
      <Badge color={done ? 'success' : DUE_COLOR[p.status]} appearance="soft" format="pill" icon={done ? 'circle-check' : 'calendar'}>
        <span aria-hidden="true">{label}</span>
        <span className="kl-sr">{description}</span>
      </Badge>
    </span>
  );
}

export interface TagProps {
  label: string;
  /** Color of the dot and the background (default: `neutral`). */
  color?: KanbanColor;
  className?: string;
}

/** Colored tag for cards and tasks ("Design", "Urgent"…). */
export function Tag({ label, color: color = 'neutral', className }: TagProps) {
  return (
    <span className={cx('kl-tag', `kl-kanban-color--${color}`, className)}>
      <span className="kl-tag-dot" aria-hidden="true" />
      {label}
    </span>
  );
}
