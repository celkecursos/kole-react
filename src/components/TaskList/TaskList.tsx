import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import { AvatarGroup, type AvatarPerson } from '../Avatar/AvatarGroup';
import { Tag, DueBadge, PriorityBadge } from '../Kanban/Parts';
import { TASK_STATUSES, type SubtaskCount, type KanbanTag, type Priority, type TaskStatus } from '../Kanban/types';
import { DragBoard, type DragColumn } from '../DragBoard/DragBoard';
import { Skeleton } from '../Skeleton/Skeleton';
import { Status } from '../Status/Status';
import { EmptyState } from '../EmptyState/EmptyState';
import './TaskList.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export interface TaskItem {
  id: string;
  title: string;
  /** Marked as done (without it, `status === 'done'` applies). */
  done?: boolean;
  /** Shown as a badge when it's "Em andamento" or "Bloqueada". */
  status?: TaskStatus;
  priority?: Priority;
  /** Due date (`Date` or `AAAA-MM-DD`). */
  dueDate?: Date | string;
  tags?: KanbanTag[];
  assignees?: AvatarPerson[];
  subtasks?: SubtaskCount;
}

/** What `onReorder` receives besides the new list. */
export interface TaskReorder<T> {
  task: T;
  from: number;
  to: number;
}

export interface TaskListProps<T extends TaskItem> {
  tasks: T[];
  /** Mark or unmark as done. Without it, the circle doesn't show. */
  onComplete?: (task: T, done: boolean) => void;
  /** Clicking the task opens the details (e.g. a side `Dialog`). */
  onOpen?: (task: T) => void;
  /** Turns on dragging to reorder; receives the list in the new order, on drop. */
  onReorder?: (tasks: T[], event: TaskReorder<T>) => void;
  /** Id of the task open in the details (stays highlighted). */
  selected?: string;
  /** View and filters: tasks with `false` disappear, and the order of the others still holds when dragging. */
  filter?: (task: T) => boolean;
  /** Extra content on each row, before the assignees. */
  extra?: (task: T) => ReactNode;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActions?: ReactNode;
  /** "Today" reference for the deadlines (default: now). */
  now?: Date;
  /** Accessible name of the list (default: "Tarefas"). */
  label?: string;
  className?: string;
}

const SINGLE = 'tarefas';

/**
 * Task list: mark as done, priority, due date, tags and
 * assignees on each row; reorders by dragging (mouse, touch and keyboard).
 */
export function TaskList<T extends TaskItem>({
  tasks,
  onComplete,
  onOpen,
  onReorder,
  selected,
  filter,
  extra,
  loading: loading = false,
  emptyTitle: emptyTitleProp,
  emptyDescription,
  emptyActions,
  now,
  label: labelProp,
  className,
}: TaskListProps<T>) {
  const tx = useMessages();
  const emptyTitle = emptyTitleProp ?? tx.taskList.emptyTitle;
  const label = labelProp ?? tx.taskList.label;
  if (loading)
    return (
      <div className={cx('kl-tasks', className)} aria-busy="true" aria-label={label}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="kl-task kl-task--skeleton">
            <Skeleton format="circle" width="1.25rem" height="1.25rem" />
            <Skeleton width={`${60 - i * 8}%`} />
          </div>
        ))}
      </div>
    );

  const visible = filter ? tasks.filter(filter) : tasks;
  if (!visible.length)
    return (
      <div className={cx('kl-tasks', 'kl-tasks--empty', className)}>
        <EmptyState title={emptyTitle} description={emptyDescription} icon="list-todo">
          {emptyActions}
        </EmptyState>
      </div>
    );

  const row = (t: T, handle: ReactNode) => {
    const done = t.done ?? t.status === 'done';
    const status = t.status && t.status !== 'open' && t.status !== 'done' ? { ...TASK_STATUSES[t.status], rotulo: tx.kanban[t.status] } : null;
    return (
      <div className={cx('kl-task', done && 'is-done', selected === t.id && 'is-selected', onOpen && 'kl-task--clickable')}>
        {onReorder && handle}
        {onComplete && (
          <button
            type="button"
            role="checkbox"
            aria-checked={done}
            className="kl-task-check"
            aria-label={interpolate(tx.taskList.doneName, { name: t.title })}
            title={done ? tx.taskList.reopen : tx.taskList.complete}
            onClick={() => onComplete(t, !done)}
          >
            <Icon icon={done ? 'circle-check' : 'circle'} />
          </button>
        )}
        <div className="kl-task-text">
          <span className="kl-task-title">
            {onOpen ? (
              <button type="button" className="kl-task-open" onClick={() => onOpen(t)} aria-current={selected === t.id ? 'true' : undefined}>
                {t.title}
              </button>
            ) : (
              t.title
            )}
          </span>
          {!!(t.tags?.length || status || t.subtasks?.total) && (
            <span className="kl-task-under">
              {status && <Status label={status.rotulo} severity={status.severity} icon={status.icon} />}
              {!!t.subtasks?.total && (
                <span className="kl-task-sub" title={interpolate(tx.kanban.subtasksDone, { done: t.subtasks.done, total: t.subtasks.total })}>
                  <Icon icon="list-checks" />
                  <span aria-hidden="true">
                    {t.subtasks.done}/{t.subtasks.total}
                  </span>
                  <span className="kl-sr">
                    {interpolate(tx.kanban.subtasksDone, { done: t.subtasks.done, total: t.subtasks.total })}
                  </span>
                </span>
              )}
              {t.tags?.map((e) => (
                <Tag key={e.label} label={e.label} color={e.color} />
              ))}
            </span>
          )}
        </div>
        <div className="kl-task-meta">
          {t.priority && <PriorityBadge priority={t.priority} compact />}
          {t.dueDate && <DueBadge dueDate={t.dueDate} done={done} now={now} />}
          {extra?.(t)}
          {t.assignees && t.assignees.length > 0 && <AvatarGroup people={t.assignees} max={2} size="1.5rem" />}
        </div>
      </div>
    );
  };

  const columns: DragColumn<T>[] = [{ id: SINGLE, title: label, items: tasks }];
  return (
    <div className={cx('kl-tasks', onReorder && 'kl-tasks--draggable', className)}>
      <DragBoard<T>
        columns={columns}
        onChange={() => {}}
        onDrop={(e) => onReorder?.(e.columns[0].items, { task: e.item, from: e.from.index, to: e.to.index })}
        visible={filter}
        renderItem={row}
        itemName={(t) => t.title}
      />
    </div>
  );
}
