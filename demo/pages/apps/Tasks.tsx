import { useState } from 'react';
import {
  Badge,
  Button,
  PageHeader,
  DateField,
  CheckboxField,
  SelectField,
  MultiSelectField,
  TextareaField,
  TextField,
  Dialog,
  Tag,
  PillFilter,
  Icon,
  TaskList,
  PRIORITIES,
  TASK_STATUSES,
  Status,
  daysBetween,
  normalize,
  relativeTime,
  useConfirm,
  useToast,
  type Priority,
  type TaskStatus,
} from '../../../src';
import { TAGS, LISTS, PEOPLE, day, tags, person, initialTasks, type DemoTask } from './data';
import './apps.css';
import { useT } from '../../i18n/useT';

type View = { type: 'meu-dia' } | { type: 'todas' } | { type: 'concluidas' } | { type: 'list'; id: string } | { type: 'etiqueta'; id: string };
type Due = 'all' | 'overdue' | 'today' | 'week';

const PRIORITY_OPTIONS = (['low', 'medium', 'high'] as Priority[]).map((p) => ({ value: p, label: PRIORITIES[p].label }));
const STATUS_OPTIONS = (Object.keys(TASK_STATUSES) as TaskStatus[]).map((s) => ({ value: s, label: TASK_STATUSES[s].label }));
const done = (t: DemoTask) => t.status === 'done';
const newId = () => `t-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

const inView = (v: View) => (t: DemoTask) => {
  if (v.type === 'meu-dia') return !!t.myDay;
  if (v.type === 'todas') return !done(t);
  if (v.type === 'concluidas') return done(t);
  if (v.type === 'list') return t.list === v.id;
  return t.tagIds.includes(v.id);
};

/** Days until the due date (`null` without a date). */
const daysUntil = (t: DemoTask) => (t.dueDate ? daysBetween(new Date(), t.dueDate) : null);
const withinDue = (p: Due) => (t: DemoTask) => {
  if (p === 'all') return true;
  const d = daysUntil(t);
  if (d === null || done(t)) return false;
  if (p === 'overdue') return d < 0;
  if (p === 'today') return d === 0;
  return d >= 0 && d <= 6;
};

export function TasksPage() {
  const { t: tx, tc, language } = useT();
  const { t } = useT();
  const toast = useToast();
  const confirm = useConfirm();
  const [tasks, setTasks] = useState(initialTasks);
  const [view, setView] = useState<View>({ type: 'meu-dia' });
  const [due, setDue] = useState<Due>('all');
  const [priorities, setPriorities] = useState<Priority[]>([]);
  const [search, setSearch] = useState('');
  const [next, setNew] = useState('');
  // task open in the panel: id, or 'nova'
  const [open, setOpen] = useState<string | null>(null);

  const ofView = tasks.filter(inView(view));
  const count = (p: Due) => ofView.filter(withinDue(p)).length;
  const term = normalize(search);
  const filter = (t: DemoTask) =>
    inView(view)(t) && withinDue(due)(t) && (!priorities.length || (!!t.priority && priorities.includes(t.priority))) && (!term || normalize(t.title).includes(term));

  const viewTitle =
    view.type === 'meu-dia'
      ? t('pages.tasks.texts.myDay')
      : view.type === 'todas'
        ? t('pages.tasks.title')
        : view.type === 'concluidas'
          ? t('pages.tasks.texts.completed')
          : view.type === 'list'
            ? LISTS.find((l) => l.id === view.id)!.label
            : t('pages.tasks.texts.label', { name: TAGS.find((e) => e.id === view.id)!.label });

  // the list row: tags and assignee come from the ids
  const rows = tasks.map((t) => ({
    ...t,
    done: done(t),
    tags: tags(t.tagIds),
    assignees: t.ownerId ? [person(t.ownerId)] : [],
  }));

  const change = (id: string, partial: Partial<DemoTask>) => setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, ...partial } : t)));
  const add = () => {
    const title = next.trim();
    if (!title) return;
    setTasks((ts) => [
      {
        id: newId(),
        title,
        status: 'open',
        priority: 'medium',
        tagIds: view.type === 'etiqueta' ? [view.id] : [],
        list: view.type === 'list' ? view.id : undefined,
        myDay: view.type === 'meu-dia',
        ownerId: 'ana',
        createdAt: new Date(),
      },
      ...ts,
    ]);
    setNew('');
    toast.success(t('pages.tasks.texts.taskCreated'));
  };
  const remove = async (t: DemoTask) => {
    if (!(await confirm.remove({ title: tx('pages.tasks.texts.deleteTask'), message: tx('pages.tasks.texts.willDeleted', { title: t.title }), acceptLabel: tc('Excluir') }))) return;
    setTasks((ts) => ts.filter((x) => x.id !== t.id));
    setOpen(null);
    toast.success(tx('pages.tasks.texts.taskDeleted'));
  };

  const viewItem = (v: View, label: string, icon: string, n: number, color?: string) => {
    const active = JSON.stringify(v) === JSON.stringify(view);
    return (
      <li key={label}>
        <button type="button" className={`demo-tasks-view${active ? ' is-active' : ''}`} aria-current={active ? 'page' : undefined} onClick={() => setView(v)}>
          {color ? <span className={`demo-tasks-dot kl-kanban-color--${color}`} aria-hidden="true" /> : <Icon icon={icon} className="demo-tasks-icon" />}
          <span className="demo-tasks-view-label">{label}</span>
          {n > 0 && <Badge color="neutral" appearance="soft" format="pill" label={String(n)} />}
        </button>
      </li>
    );
  };

  const openTask = open && open !== 'nova' ? tasks.find((t) => t.id === open) : undefined;
  const today = new Intl.DateTimeFormat(language, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

  return (
    <div className="demo-tasks">
      <nav className="demo-tasks-side" aria-label={t('pages.tasks.texts.taskViews')}>
        <ul>
          {viewItem({ type: 'meu-dia' }, t('pages.tasks.texts.myDay'), 'sun', tasks.filter((t) => t.myDay && !done(t)).length)}
          {viewItem({ type: 'todas' }, t('pages.tasks.title'), 'list-todo', tasks.filter((t) => !done(t)).length)}
          {viewItem({ type: 'concluidas' }, t('pages.tasks.texts.completed'), 'circle-check', tasks.filter(done).length)}
        </ul>
        <h2 className="demo-tasks-side-title">{t('pages.tasks.texts.myLists')}</h2>
        <ul>{LISTS.map((l) => viewItem({ type: 'list', id: l.id }, l.label, '', tasks.filter((t) => t.list === l.id && !done(t)).length, l.color))}</ul>
        <h2 className="demo-tasks-side-title">{t('pages.tasks.texts.labels')}</h2>
        <div className="demo-tasks-tags">
          {TAGS.filter((e) => tasks.some((t) => t.tagIds.includes(e.id))).map((e) => {
            const active = view.type === 'etiqueta' && view.id === e.id;
            return (
              <button
                key={e.id}
                type="button"
                className={`demo-tasks-tag${active ? ' is-active' : ''}`}
                aria-pressed={active}
                onClick={() => setView(active ? { type: 'todas' } : { type: 'etiqueta', id: e.id })}
              >
                <Tag label={tc(e.label)} color={e.color} />
              </button>
            );
          })}
        </div>
      </nav>

      <div className="demo-stack demo-tasks-main">
        <PageHeader
          title={viewTitle}
          icon={view.type === 'meu-dia' ? 'sun' : 'list-todo'}
          breadcrumb
          actions={<Button label={t('pages.tasks.texts.newTask')} icon="plus" onClick={() => setOpen('nova')} />}
        >
          {view.type === 'meu-dia' ? t('pages.tasks.texts.whatYouPlannedToday', { day: `${today.charAt(0).toUpperCase()}${today.slice(1)}` }) : tc('Arraste pela alça para mudar a ordem.')}
        </PageHeader>

        <form
          className="demo-tasks-new"
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
        >
          <TextField icon="plus" placeholder={t('pages.tasks.texts.addTaskPressEnter')} aria-label={t('pages.tasks.texts.newTaskTitle')} value={next} onChange={setNew} />
          <Button type="submit" label={t('pages.tasks.texts.add')} disabled={!next.trim()} />
        </form>

        <div className="demo-apps-filters">
          <PillFilter<Due>
            label={t('pages.tasks.texts.deadline')}
            value={due}
            onChange={setDue}
            layout="scroll"
            options={[
              { value: 'all', label: t('pages.tasks.texts.all', { value: count('all') }) },
              { value: 'overdue', label: t('pages.tasks.texts.overdue', { value: count('overdue') }) },
              { value: 'today', label: t('pages.tasks.texts.today', { value: count('today') }) },
              { value: 'week', label: t('pages.tasks.texts.week', { value: count('week') }) },
            ]}
          />
          <MultiSelectField placeholder={t('pages.tasks.texts.priority')} aria-label={t('pages.tasks.texts.priority')} options={PRIORITY_OPTIONS} value={priorities} onChange={setPriorities} />
          <TextField icon="search" placeholder={t('pages.tasks.texts.searchTasks')} aria-label={t('pages.tasks.texts.searchTasks')} value={search} onChange={setSearch} />
        </div>

        <TaskList
          label={viewTitle}
          tasks={rows}
          filter={filter}
          selected={open ?? undefined}
          onOpen={(t) => setOpen(t.id)}
          onComplete={(t, c) => {
            change(t.id, { status: c ? 'done' : 'open' });
            toast.success(c ? tx('pages.tasks.texts.taskCompleted') : tx('pages.tasks.texts.taskReopened'));
          }}
          onReorder={(nova) => {
            setTasks(nova);
            toast.info(t('pages.tasks.texts.taskOrderSaved'));
          }}
          emptyTitle={view.type === 'meu-dia' && !search ? t('pages.tasks.texts.yourDayFree') : t('pages.tasks.texts.noTasksFound')}
          emptyDescription={view.type === 'meu-dia' && !search ? t('pages.tasks.texts.addTasksMyDay') : t('pages.tasks.texts.createTaskChangeFilters')}
        />
      </div>

      {open && (
        <TaskPanel
          key={open}
          task={openTask}
          onClose={() => setOpen(null)}
          onSave={(t) => {
            setTasks((ts) => (ts.some((x) => x.id === t.id) ? ts.map((x) => (x.id === t.id ? t : x)) : [t, ...ts]));
            toast.success(openTask ? tx('pages.tasks.texts.taskSaved') : tx('pages.tasks.texts.taskCreated'));
            setOpen(null);
          }}
          onDelete={remove}
        />
      )}
    </div>
  );
}

function TaskPanel({
  task,
  onClose,
  onSave,
  onDelete,
}: {
  task?: DemoTask;
  onClose: () => void;
  onSave: (t: DemoTask) => void;
  onDelete: (t: DemoTask) => void;
}) {
  const { t: tx, language, tc } = useT();
  const [t, setT] = useState<DemoTask>(
    () => task ?? { id: newId(), title: '', status: 'open', priority: 'medium', tagIds: [], ownerId: 'ana', createdAt: new Date() },
  );
  const [error, setError] = useState('');
  const change = (p: Partial<DemoTask>) => setT((x) => ({ ...x, ...p }));
  const s = TASK_STATUSES[t.status];
  const save = (extra: Partial<DemoTask> = {}) => {
    if (!t.title.trim()) return setError(tc('Informe o título da tarefa.'));
    onSave({ ...t, ...extra, title: t.title.trim() });
  };

  return (
    <Dialog
      open
      appearance="side"
      size="medium"
      onClose={onClose}
      title={task ? tx('pages.tasks.texts.taskDetails') : tx('pages.tasks.texts.newTask')}
      subtitle={task ? tx('pages.tasks.texts.created', { value: relativeTime(task.createdAt, undefined, language) }) : undefined}
      icon="list-todo"
      footer={
        <>
          {task && <Button label={tx('pages.tasks.texts.delete')} icon="trash-2" appearance="text" severity="danger" className="demo-apps-footer-left" onClick={() => onDelete(task)} />}
          <Button label={tx('pages.tasks.texts.cancel')} appearance="outline" severity="secondary" onClick={onClose} />
          <Button label={tx('pages.tasks.texts.save')} icon="save" onClick={() => save()} />
        </>
      }
    >
      <div className="demo-apps-form">
        {task && (
          <div className="demo-task-status">
            <Status label={tc(s.label)} severity={s.severity} icon={s.icon} />
            <div className="demo-apps-line">
              {t.status !== 'in-progress' && t.status !== 'done' && (
                <Button label={tx('pages.tasks.texts.start')} icon="play" appearance="outline" size="small" onClick={() => save({ status: 'in-progress' })} />
              )}
              {t.status !== 'locked' && t.status !== 'done' && (
                <Button label={tx('pages.tasks.texts.block')} icon="lock" appearance="outline" severity="danger" size="small" onClick={() => save({ status: 'locked' })} />
              )}
              {t.status === 'done' ? (
                <Button label={tx('pages.tasks.texts.reopen')} icon="rotate-cw" appearance="outline" severity="secondary" size="small" onClick={() => save({ status: 'open' })} />
              ) : (
                <Button label={tx('pages.tasks.texts.complete')} icon="circle-check" severity="success" size="small" onClick={() => save({ status: 'done' })} />
              )}
            </div>
          </div>
        )}
        <TextField label={tx('pages.tasks.texts.title')} required value={t.title} onChange={(v) => (change({ title: v }), setError(''))} error={error} autoFocus={!task} />
        <TextareaField label={tx('pages.tasks.texts.description')} placeholder={tx('pages.tasks.texts.detailsContextLinks')} value={t.description ?? ''} onChange={(v) => change({ description: v || undefined })} rows={3} />
        <div className="demo-grid-2 demo-task-fields">
          <SelectField label={tx('pages.tasks.texts.status')} options={STATUS_OPTIONS} value={t.status} onChange={(v) => v && change({ status: v })} />
          <SelectField label={tx('pages.tasks.texts.priority')} options={PRIORITY_OPTIONS} value={t.priority ?? null} onChange={(v) => change({ priority: v ?? undefined })} clearButton placeholder={tx('pages.tasks.texts.noPriority')} />
          <DateField label={tx('pages.tasks.texts.dueDate')} value={typeof t.dueDate === 'string' ? t.dueDate : ''} onChange={(v) => change({ dueDate: v || undefined })} />
          <SelectField
            label={tx('pages.tasks.texts.assignee')}
            options={PEOPLE.map((p) => ({ value: p.id, label: tc(p.name) }))}
            value={t.ownerId ?? null}
            onChange={(v) => change({ ownerId: v ?? undefined })}
            clearButton
            placeholder={tx('pages.tasks.texts.nobody')}
          />
          <SelectField label={tx('pages.tasks.texts.list')} options={LISTS.map((l) => ({ value: l.id, label: tc(l.label) }))} value={t.list ?? null} onChange={(v) => change({ list: v ?? undefined })} clearButton placeholder={tx('pages.tasks.texts.noList')} />
          <MultiSelectField label={tx('pages.tasks.texts.labels')} options={TAGS.map((e) => ({ value: e.id, label: tc(e.label) }))} value={t.tagIds} onChange={(v) => change({ tagIds: v })} />
        </div>
        <div className="demo-apps-line">
          <Button label={tx('pages.tasks.texts.today2')} appearance="text" size="small" onClick={() => change({ dueDate: day(0) })} />
          <Button label={tx('pages.tasks.texts.tomorrow')} appearance="text" size="small" onClick={() => change({ dueDate: day(1) })} />
          <Button label={tx('pages.tasks.texts.nextWeek')} appearance="text" size="small" onClick={() => change({ dueDate: day(7) })} />
        </div>
        <CheckboxField label={tx('pages.tasks.texts.myDay2')} appearance="switch" value={!!t.myDay} onChange={(v) => change({ myDay: v })} />
      </div>
    </Dialog>
  );
}
