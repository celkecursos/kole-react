import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import { shortDate, toDate, dueStatus } from '../../utils/time';
import { Badge, type BadgeColor } from '../Badge/Badge';
import { CHAVE_PRIORIDADE, PRIORITIES, type KanbanColor, type Priority } from './types';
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
export function PriorityBadge({ priority: prioridade, compact: compacto = false, className }: PriorityBadgeProps) {
  const t = useMessages();
  const p = { ...PRIORITIES[prioridade], rotulo: t.kanban[CHAVE_PRIORIDADE[prioridade]] };
  const texto = interpolate(t.kanban.prioridade, { nome: p.rotulo.toLowerCase() });
  if (compacto)
    return (
      <span className={cx('kl-priority-icon', className)} data-color={p.severity} title={texto}>
        <Icon icon="flag" />
        <span className="kl-sr">{texto}</span>
      </span>
    );
  return (
    <span title={texto} className={className}>
      <Badge color={p.severity} appearance="soft" format="pill" icon="flag">
        <span aria-hidden="true">{p.rotulo}</span>
        <span className="kl-sr">{texto}</span>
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

const COR_PRAZO: Record<string, BadgeColor> = { overdue: 'danger', today: 'warning', soon: 'warning', 'on-time': 'neutral' };

/** Due date colored by its status: overdue, today, soon or on time. */
export function DueBadge({ dueDate: vencimento, done: concluido = false, soonDays: emBreve, now: agora = new Date(), className }: DueBadgeProps) {
  const t = useMessages();
  const idioma = useLanguage();
  const p = dueStatus(vencimento, agora, emBreve, idioma);
  // done: being late no longer matters, only the date stays
  const rotulo = concluido ? shortDate(vencimento, agora, idioma) : p.label;
  const descricao = concluido ? interpolate(t.tempo.concluido, { data: dateFormat(idioma, { day: '2-digit', month: '2-digit', year: 'numeric' }).format(toDate(vencimento)) }) : p.description;
  return (
    <span title={descricao} className={className}>
      <Badge color={concluido ? 'success' : COR_PRAZO[p.status]} appearance="soft" format="pill" icon={concluido ? 'circle-check' : 'calendar'}>
        <span aria-hidden="true">{rotulo}</span>
        <span className="kl-sr">{descricao}</span>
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
export function Tag({ label: rotulo, color: cor = 'neutral', className }: TagProps) {
  return (
    <span className={cx('kl-tag', `kl-kanban-color--${cor}`, className)}>
      <span className="kl-tag-dot" aria-hidden="true" />
      {rotulo}
    </span>
  );
}
