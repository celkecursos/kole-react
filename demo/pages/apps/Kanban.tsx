import { useMemo, useState, type ReactNode } from 'react';
import {
  Button,
  PageHeader,
  DateField,
  CheckboxField,
  SelectField,
  MultiSelectField,
  TextareaField,
  TextField,
  Card,
  KanbanCard,
  Dialog,
  ChoiceGroup,
  AvatarGroup,
  Kanban,
  CardList,
  PRIORITIES,
  Progress,
  EmptyState,
  normalize,
  relativeTime,
  useConfirm,
  useToast,
  type KanbanColor,
  type Priority,
} from '../../../src';
import {
  TAGS,
  PEOPLE,
  day,
  tags,
  formatCurrency,
  person,
  people,
  initialBoards,
  type DemoCard,
  type DemoColumn,
  type DemoBoard,
} from './data';
import './apps.css';
import { useT, type DemoTranslator } from '../../i18n/useT';

const PRIORITY_OPTIONS = (Object.keys(PRIORITIES) as Priority[]).map((p) => ({ value: p, label: PRIORITIES[p].label }));
const PEOPLE_OPTIONS = PEOPLE.map((p) => ({ value: p.id, label: p.name }));
const TAGS_OPTIONS = TAGS.map((e) => ({ value: e.id, label: e.label }));
const BOARD_COLORS = (t: DemoTranslator['t']): { value: KanbanColor; label: string }[] => ([
  { value: 'primary', label: t('pages.kanban.texts.blue') },
  { value: 'chart-3', label: t('pages.kanban.texts.green') },
  { value: 'chart-2', label: t('pages.kanban.texts.orange') },
  { value: 'chart-4', label: t('pages.kanban.texts.purple') },
  { value: 'chart-5', label: t('pages.kanban.texts.pink') },
]);

const countCards = (q: DemoBoard) => q.columns.reduce((n, c) => n + c.items.length, 0);
const completed = (q: DemoBoard) => q.columns.find((c) => c.id === q.doneColumn)?.items.length ?? 0;
const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

/** Listing (/apps/kanban) and board (/apps/kanban/<id>), with the boards kept here while the demo is open. */
export function KanbanPage({ route, navigate }: { route: string; navigate: (rota: string) => void }) {
  const { t } = useT();
  const [boards, setBoards] = useState(initialBoards);
  const id = route.startsWith('/apps/kanban/') ? route.slice('/apps/kanban/'.length) : null;
  const change = (qid: string, f: (q: DemoBoard) => DemoBoard) => setBoards((qs) => qs.map((q) => (q.id === qid ? { ...f(q), updated: new Date() } : q)));
  const toggleFavorite = (qid: string) => setBoards((qs) => qs.map((q) => (q.id === qid ? { ...q, favorite: !q.favorite } : q)));

  if (!id)
    return (
      <BoardList
        boards={boards}
        open={(q) => navigate(`/apps/kanban/${q.id}`)}
        toggleFavorite={toggleFavorite}
        create={(q) => {
          setBoards((qs) => [q, ...qs]);
          navigate(`/apps/kanban/${q.id}`);
        }}
      />
    );

  const board = boards.find((q) => q.id === id);
  if (!board)
    return (
      <div className="demo-stack">
        <PageHeader title={t('pages.kanban.texts.boardNotFound')} icon="square-kanban" />
        <EmptyState title={t('pages.kanban.texts.boardNotFound')} description={t('pages.kanban.texts.boardYoureLookingDoesnt')} icon="square-kanban">
          <Button label={t('pages.kanban.texts.backBoards')} icon="arrow-left" onClick={() => navigate('/apps/kanban')} />
        </EmptyState>
      </div>
    );

  return <BoardPage key={board.id} board={board} change={(f) => change(board.id, f)} toggleFavorite={() => toggleFavorite(board.id)} />;
}

// ------------------------------------------------------------- listagem

function BoardList({
  boards,
  open,
  toggleFavorite,
  create,
}: {
  boards: DemoBoard[];
  open: (q: DemoBoard) => void;
  toggleFavorite: (id: string) => void;
  create: (q: DemoBoard) => void;
}) {
  const { t, language, tc } = useT();
  const [search, setSearch] = useState('');
  const [creating, setCreating] = useState(false);
  const term = normalize(search);
  const found = boards.filter((q) => !term || normalize(`${tc(q.name)} ${tc(q.description)}`).includes(term));
  const favorites = found.filter((q) => q.favorite);

  const card = (q: DemoBoard) => {
    const total = countCards(q);
    const done = completed(q);
    return (
      <Card
        className={`demo-board kl-kanban-color--${q.color}`}
        onClick={() => open(q)}
        aria-label={t('pages.kanban.texts.openBoard', { name: q.name })}
        title={tc(q.name)}
        subtitle={tc(q.description)}
        tools={
          <Button
            icon="star"
            appearance="text"
            severity={q.favorite ? 'accent' : 'secondary'}
            size="small"
            pressed={q.favorite}
            aria-label={q.favorite ? t('pages.kanban.texts.removeFavorites', { name: q.name }) : t('pages.kanban.texts.addFavorites', { name: q.name })}
            tooltip={q.favorite ? t('pages.kanban.texts.removeFavorites2') : t('pages.kanban.texts.addFavorites2')}
            className={q.favorite ? 'demo-favorite is-favorito' : 'demo-favorite'}
            onClick={() => toggleFavorite(q.id)}
          />
        }
        footer={
          <div className="demo-board-footer">
            <AvatarGroup people={people(q.members)} label={t('pages.kanban.texts.members')} />
            <small>{t('pages.kanban.texts.updated')}{relativeTime(q.updated, undefined, language)}</small>
          </div>
        }
      >
        <div className="demo-board-numbers">
          <span>
            {q.columns.length} {q.columns.length === 1 ? tc('coluna') : tc('colunas')}
          </span>
          <span>
            {total} {total === 1 ? tc('cartão') : tc('cartões')}
          </span>
        </div>
        {total > 0 && q.doneColumn && (
          <Progress value={done} max={total} height="sm" showValue="end" color="success" label={t('pages.kanban.texts.done', { name: q.name })} />
        )}
      </Card>
    );
  };

  return (
    <div className="demo-stack">
      <PageHeader
        title={t('pages.kanban.title')}
        icon="square-kanban"
        breadcrumb
        actions={<Button label={t('pages.kanban.texts.createBoard')} icon="plus" onClick={() => setCreating(true)} />}
      >{t('pages.kanban.texts.organizeProjectsTasksColumns')}</PageHeader>
      <div className="demo-apps-bar">
        <TextField icon="search" placeholder={t('pages.kanban.texts.searchBoards')} aria-label={t('pages.kanban.texts.searchBoards')} value={search} onChange={setSearch} />
      </div>
      {favorites.length > 0 && (
        <section className="demo-apps-section" aria-labelledby="quadros-favoritos">
          <h2 id="quadros-favoritos" className="demo-apps-section-title">{t('pages.kanban.texts.favorites')}</h2>
          <CardList items={favorites} card={card} getKey={(q) => q.id} minWidth="17rem" label={t('pages.kanban.texts.favoriteBoards')} />
        </section>
      )}
      <section className="demo-apps-section" aria-labelledby="quadros-todos">
        <h2 id="quadros-todos" className="demo-apps-section-title">{t('pages.kanban.texts.allBoards')}</h2>
        <CardList
          items={found}
          card={card}
          getKey={(q) => q.id}
          minWidth="17rem"
          label={t('pages.kanban.texts.allBoards')}
          emptyTitle={search ? t('pages.kanban.texts.noBoardsFound') : t('pages.kanban.texts.noBoardsYet')}
          emptyDescription={search ? t('pages.kanban.texts.tryAnotherSearch') : t('pages.kanban.texts.createFirstBoardOrganize')}
          emptyIcon="square-kanban"
        />
      </section>
      <NewBoardDialog open={creating} onClose={() => setCreating(false)} onCreate={create} />
    </div>
  );
}

function NewBoardDialog({ open, onClose, onCreate }: { open: boolean; onClose: () => void; onCreate: (q: DemoBoard) => void }) {
  const { t, tc } = useT();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState<KanbanColor>('primary');
  const [template, setTemplate] = useState<'basico' | 'vazio'>('basico');
  const [error, setError] = useState('');
  const close = () => {
    setName('');
    setDescription('');
    setError('');
    onClose();
  };
  const create = () => {
    if (!name.trim()) return setError(tc('Informe o nome do quadro.'));
    const columns: DemoColumn[] =
      template === 'basico'
        ? [
            { id: newId('col'), title: t('pages.kanban.texts.do'), color: 'neutral', items: [] },
            { id: newId('col'), title: t('pages.kanban.texts.progress'), color: 'info', items: [] },
            { id: 'feito', title: t('pages.kanban.texts.done2'), color: 'success', items: [] },
          ]
        : [];
    onCreate({
      id: newId('quadro'),
      name: name.trim(),
      description: description.trim(),
      color,
      favorite: false,
      updated: new Date(),
      members: ['ana'],
      doneColumn: template === 'basico' ? 'feito' : undefined,
      columns,
    });
    close();
  };
  return (
    <Dialog
      open={open}
      onClose={close}
      title={t('pages.kanban.texts.createBoard')}
      icon="square-kanban"
      footer={
        <>
          <Button label={t('pages.kanban.texts.cancel')} appearance="outline" severity="secondary" onClick={close} />
          <Button label={t('pages.kanban.texts.createBoard')} icon="plus" onClick={create} />
        </>
      }
    >
      <div className="demo-apps-form">
        <TextField label={t('pages.kanban.texts.name')} required value={name} onChange={(v) => (setName(v), setError(''))} error={error} autoFocus />
        <TextareaField label={t('pages.kanban.texts.description')} value={description} onChange={setDescription} rows={2} />
        <SelectField label={t('pages.kanban.texts.color')} options={BOARD_COLORS(t)} value={color} onChange={(v) => v && setColor(v)} />
        <ChoiceGroup
          label={t('pages.kanban.texts.columns')}
          options={[
            { value: 'basico', label: t('pages.kanban.texts.doProgressDone') },
            { value: 'vazio', label: t('pages.kanban.texts.startWithoutColumns') },
          ]}
          value={template}
          onChange={(v) => setTemplate(v as 'basico' | 'vazio')}
          appearance="radio"
        />
      </div>
    </Dialog>
  );
}

// ---------------------------------------------------------------- quadro

function BoardPage({
  board,
  change,
  toggleFavorite,
}: {
  board: DemoBoard;
  change: (f: (q: DemoBoard) => DemoBoard) => void;
  toggleFavorite: () => void;
}) {
  const { t, tc } = useT();
  const toast = useToast();
  const confirm = useConfirm();
  const [search, setSearch] = useState('');
  const [tagFilter, setTagFilter] = useState<string[]>([]);
  const [peopleFilter, setPeopleFilter] = useState<string[]>([]);
  const [priorityFilter, setPriorityFilter] = useState<Priority[]>([]);
  // card open in the detail: an existing id, or { coluna } for a new one
  const [open, setOpen] = useState<{ id?: string; column: string } | null>(null);

  const hasFilter = !!(search || tagFilter.length || peopleFilter.length || priorityFilter.length);
  const term = normalize(search);
  const filter = useMemo(() => {
    if (!hasFilter) return undefined;
    return (c: DemoCard) =>
      (!term || normalize(`${tc(c.title)} ${tc(c.description) ?? ''} ${c.business?.company ?? ''}`).includes(term)) &&
      (!tagFilter.length || tagFilter.some((e) => c.tags.includes(e))) &&
      (!peopleFilter.length || peopleFilter.some((p) => c.assignees.includes(p))) &&
      (!priorityFilter.length || (!!c.priority && priorityFilter.includes(c.priority)));
  }, [hasFilter, term, tagFilter, peopleFilter, priorityFilter]);
  const clear = () => {
    setSearch('');
    setTagFilter([]);
    setPeopleFilter([]);
    setPriorityFilter([]);
  };

  const columns = board.columns;
  // sample column titles in the language; on change, the stored title comes back (what the person typed stays as is)
  const columnsInLanguage = useMemo(() => columns.map((c) => ({ ...c, title: tc(c.title) })), [columns, tc]);
  const savedTitle = (cs: DemoColumn[]) => cs.map((c) => ({ ...c, title: columns.find((o) => o.id === c.id)?.title ?? c.title }));
  const changeColumns = (f: (cs: DemoColumn[]) => DemoColumn[]) => change((q) => ({ ...q, columns: f(q.columns) }));
  const columnOf = (id: string) => columns.find((c) => c.items.some((i) => i.id === id));
  const openCard = open?.id ? columns.flatMap((c) => c.items).find((i) => i.id === open.id) : undefined;

  const saveCard = (c: DemoCard, columnId: string) => {
    changeColumns((cs) => {
      const withoutIt = cs.map((col) => ({ ...col, items: col.items.filter((i) => i.id !== c.id) }));
      const fromHere = cs.find((col) => col.items.some((i) => i.id === c.id));
      return withoutIt.map((col) => {
        if (col.id !== columnId) return col;
        // in the same column, it stays in place; in another, it goes to the end
        if (fromHere?.id === columnId) {
          const i = fromHere.items.findIndex((x) => x.id === c.id);
          const items = [...col.items];
          items.splice(i, 0, c);
          return { ...col, items };
        }
        return { ...col, items: [...col.items, c] };
      });
    });
    toast.success(open?.id ? t('pages.kanban.texts.cardSaved') : t('pages.kanban.texts.cardCreated'));
    setOpen(null);
  };

  const deleteCard = async (c: DemoCard) => {
    if (!(await confirm.remove({ title: t('pages.kanban.texts.deleteCard'), message: t('pages.kanban.texts.willDeleted', { title: c.title }), acceptLabel: tc('Excluir') }))) return;
    changeColumns((cs) => cs.map((col) => ({ ...col, items: col.items.filter((i) => i.id !== c.id) })));
    setOpen(null);
    toast.success(t('pages.kanban.texts.cardDeleted'));
  };

  return (
    <div className="demo-stack">
      <PageHeader
        title={tc(board.name)}
        icon="square-kanban"
        breadcrumb
        actions={
          <div className="demo-apps-actions">
            <AvatarGroup people={people(board.members)} label={t('pages.kanban.texts.members')} max={4} size="2rem" />
            <Button
              icon="star"
              appearance="outline"
              severity={board.favorite ? 'accent' : 'secondary'}
              pressed={board.favorite}
              aria-label={board.favorite ? t('pages.kanban.texts.removeFavorites2') : t('pages.kanban.texts.addFavorites2')}
              tooltip={board.favorite ? t('pages.kanban.texts.removeFavorites2') : t('pages.kanban.texts.addFavorites2')}
              className={board.favorite ? 'demo-favorite is-favorito' : 'demo-favorite'}
              onClick={toggleFavorite}
            />
            {columns.length > 0 && <Button label={t('pages.kanban.texts.newCard')} icon="plus" onClick={() => setOpen({ column: columns[0].id })} />}
          </div>
        }
      >
        {tc(board.description)}
      </PageHeader>

      {columns.length > 0 && (
        <div className="demo-apps-filters" role="search" aria-label={t('pages.kanban.texts.filterCards')}>
          <TextField icon="search" placeholder={t('pages.kanban.texts.searchCards')} aria-label={t('pages.kanban.texts.searchCards')} value={search} onChange={setSearch} />
          <MultiSelectField placeholder={t('pages.kanban.texts.labels')} aria-label={t('pages.kanban.texts.labels')} options={TAGS_OPTIONS} value={tagFilter} onChange={setTagFilter} />
          <MultiSelectField placeholder={t('pages.kanban.texts.assignees')} aria-label={t('pages.kanban.texts.assignees')} options={PEOPLE_OPTIONS} value={peopleFilter} onChange={setPeopleFilter} />
          <MultiSelectField placeholder={t('pages.kanban.texts.priority')} aria-label={t('pages.kanban.texts.priority')} options={PRIORITY_OPTIONS} value={priorityFilter} onChange={setPriorityFilter} />
          {hasFilter && <Button label={t('pages.kanban.texts.clear')} icon="funnel-x" appearance="text" severity="secondary" onClick={clear} />}
        </div>
      )}

      <Kanban<DemoCard, DemoColumn>
        label={t('pages.kanban.texts.board', { name: board.name })}
        columns={columnsInLanguage}
        onChange={(cs) => changeColumns(() => savedTitle(cs))}
        onDrop={({ item, to: dest, from: de }) => {
          if (dest.column !== de.column) toast.info(t('pages.kanban.texts.moved', { title: item.title, title2: tc(columns.find((c) => c.id === dest.column)?.title) ?? '' }));
        }}
        onColumnDrop={() => toast.info(t('pages.kanban.texts.columnOrderSaved'))}
        filter={filter}
        itemName={(c) => c.title}
        renderCard={(c, handleNode) => (
          <BoardCard card={c} handleNode={handleNode} done={columnOf(c.id)?.id === board.doneColumn} open={() => setOpen({ id: c.id, column: columnOf(c.id)!.id })} />
        )}
        onCardAdd={(columnId, title) =>
          changeColumns((cs) => cs.map((c) => (c.id === columnId ? { ...c, items: [...c.items, { id: newId('c'), title, tags: [], assignees: [], subtasks: [], comments: [] }] } : c)))
        }
        onColumnAdd={(title) => changeColumns((cs) => [...cs, { id: newId('col'), title, items: [] }])}
        onColumnRename={(cid, title) => changeColumns((cs) => cs.map((c) => (c.id === cid ? { ...c, title } : c)))}
        onColumnCollapse={(cid, collapsed) => changeColumns((cs) => cs.map((c) => (c.id === cid ? { ...c, collapsed } : c)))}
        onColumnDelete={async (cid) => {
          const col = columns.find((c) => c.id === cid)!;
          const n = col.items.length;
          const ok = await confirm.remove({
            title: t('pages.kanban.texts.deleteColumn', { title: col.title }),
            message: n ? t('pages.kanban.texts.the', { v: n === 1 ? 'cartão dela também será excluído' : `${n} cartões dela também serão excluídos` }) : t('pages.kanban.texts.columnEmpty'),
            acceptLabel: tc('Excluir coluna'),
          });
          if (ok) changeColumns((cs) => cs.filter((c) => c.id !== cid));
        }}
        columnActions={(c) => [{ id: 'limite', label: c.limit ? t('pages.kanban.texts.removeLimit', { limit: c.limit }) : t('pages.kanban.texts.limit3Cards'), icon: 'sliders-horizontal' }]}
        onColumnActionSelect={(action, c) => {
          if (action === 'limite') changeColumns((cs) => cs.map((x) => (x.id === c.id ? { ...x, limit: x.limit ? undefined : 3 } : x)));
        }}
      />

      {open && (
        <CardDialog
          key={open.id ?? 'novo'}
          card={openCard}
          initialColumn={open.column}
          columns={columns}
          onClose={() => setOpen(null)}
          onSave={saveCard}
          onDelete={deleteCard}
        />
      )}
    </div>
  );
}

/** The board card, built with the demo data (the sales pipeline uses the `extra` slot). */
function BoardCard({ card: c, handleNode, done, open }: { card: DemoCard; handleNode: ReactNode; done: boolean; open: () => void }) {
  const { t, tc } = useT();
  const feitas = c.subtasks.filter((s) => s.done).length;
  return (
    <KanbanCard
      title={tc(c.title)}
      description={tc(c.description)}
      cover={c.cover}
      tags={tags(c.tags)}
      priority={c.priority}
      dueDate={c.due}
      done={done}
      subtasks={c.subtasks.length ? { done: feitas, total: c.subtasks.length } : undefined}
      attachments={c.attachments}
      comments={c.comments.length}
      assignees={people(c.assignees)}
      handle={handleNode}
      onOpen={open}
      extra={
        c.business && (
          <div className="demo-business">
            <span>{c.business.company}</span>
            <strong>{formatCurrency(c.business.value)}</strong>
            <Progress value={c.business.chance} height="xs" color={c.business.chance >= 70 ? 'success' : 'primary'} label={t('pages.kanban.texts.chanceClosing')} />
            <small>{t('pages.kanban.texts.chance', { chance: c.business.chance })}</small>
          </div>
        )
      }
    />
  );
}

function CardDialog({
  card,
  initialColumn,
  columns,
  onClose,
  onSave,
  onDelete,
}: {
  card?: DemoCard;
  initialColumn: string;
  columns: DemoColumn[];
  onClose: () => void;
  onSave: (c: DemoCard, columnId: string) => void;
  onDelete: (c: DemoCard) => void;
}) {
  const { t, language, tc } = useT();
  const [c, setC] = useState<DemoCard>(
    () => card ?? { id: newId('c'), title: '', tags: [], assignees: [], subtasks: [], comments: [] },
  );
  const [column, setColumn] = useState(initialColumn);
  const [newSub, setNewSub] = useState('');
  const [comentario, setComment] = useState('');
  const [error, setError] = useState('');
  const change = (partial: Partial<DemoCard>) => setC((x) => ({ ...x, ...partial }));

  const save = () => {
    if (!c.title.trim()) return setError(tc('Informe o título do cartão.'));
    onSave({ ...c, title: c.title.trim() }, column);
  };
  const addSub = () => {
    if (!newSub.trim()) return;
    change({ subtasks: [...c.subtasks, { id: newId('s'), text: newSub.trim(), done: false }] });
    setNewSub('');
  };
  const comment = () => {
    if (!comentario.trim()) return;
    change({ comments: [...c.comments, { author: 'ana', text: comentario.trim(), whenText: new Date() }] });
    setComment('');
  };
  const done = c.subtasks.filter((s) => s.done).length;

  return (
    <Dialog
      open
      onClose={onClose}
      title={card ? t('pages.kanban.texts.cardDetails') : t('pages.kanban.texts.newCard')}
      subtitle={card ? t('pages.kanban.texts.in', { title: columns.find((x) => x.id === initialColumn)?.title ?? '' }) : undefined}
      icon="square-kanban"
      size="large"
      fullScreenBelow="md"
      footer={
        <>
          {card && <Button label={t('pages.kanban.texts.delete')} icon="trash-2" appearance="text" severity="danger" className="demo-apps-footer-left" onClick={() => onDelete(card)} />}
          <Button label={t('pages.kanban.texts.cancel')} appearance="outline" severity="secondary" onClick={onClose} />
          <Button label={card ? t('pages.kanban.texts.save') : t('pages.kanban.texts.createCard')} icon="save" onClick={save} />
        </>
      }
    >
      <div className="demo-card-detail">
        <div className="demo-apps-form">
          <TextField label={t('pages.kanban.texts.title')} required value={c.title} onChange={(v) => (change({ title: v }), setError(''))} error={error} autoFocus={!card} />
          <TextareaField label={t('pages.kanban.texts.description')} placeholder={t('pages.kanban.texts.addDescription')} value={c.description ?? ''} onChange={(v) => change({ description: v || undefined })} rows={3} />

          <fieldset className="demo-apps-group">
            <legend>{t('pages.kanban.texts.subtasks')}{c.subtasks.length > 0 && (
                <small>{t('pages.kanban.texts.of', { done, n: c.subtasks.length })}</small>
              )}
            </legend>
            {c.subtasks.length > 0 && <Progress value={done} max={c.subtasks.length} height="xs" color={done === c.subtasks.length ? 'success' : 'primary'} label={t('pages.kanban.texts.subtasksDone')} />}
            {c.subtasks.map((s) => (
              <div key={s.id} className="demo-sub">
                <CheckboxField label={tc(s.text)} value={s.done} onChange={(v) => change({ subtasks: c.subtasks.map((x) => (x.id === s.id ? { ...x, done: v } : x)) })} />
                <Button
                  icon="x"
                  appearance="text"
                  severity="secondary"
                  size="small"
                  aria-label={t('pages.kanban.texts.removeSubtask', { text: s.text })}
                  onClick={() => change({ subtasks: c.subtasks.filter((x) => x.id !== s.id) })}
                />
              </div>
            ))}
            <div className="demo-apps-line">
              <TextField
                placeholder={t('pages.kanban.texts.newSubtask')}
                aria-label={t('pages.kanban.texts.newSubtask')}
                value={newSub}
                onChange={setNewSub}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSub();
                  }
                }}
              />
              <Button label={t('pages.kanban.texts.add')} icon="plus" appearance="outline" severity="secondary" onClick={addSub} disabled={!newSub.trim()} />
            </div>
          </fieldset>

          <fieldset className="demo-apps-group">
            <legend>{t('pages.kanban.texts.activity')}</legend>
            {c.comments.length === 0 && <p className="demo-apps-none">{t('pages.kanban.texts.noCommentsYet')}</p>}
            <ul className="demo-comments">
              {c.comments.map((m, i) => (
                <li key={i}>
                  <AvatarGroup people={[person(m.author)]} size="1.75rem" label={t('pages.kanban.texts.author')} />
                  <div>
                    <strong>{tc(person(m.author).name)}</strong> <small>{relativeTime(m.whenText, undefined, language)}</small>
                    <p>{tc(m.text)}</p>
                  </div>
                </li>
              ))}
            </ul>
            <TextareaField placeholder={t('pages.kanban.texts.writeComment')} aria-label={t('pages.kanban.texts.comment')} value={comentario} onChange={setComment} rows={2} />
            <div>
              <Button label={t('pages.kanban.texts.comment2')} icon="send" size="small" onClick={comment} disabled={!comentario.trim()} />
            </div>
          </fieldset>
        </div>

        <aside className="demo-apps-form demo-card-side" aria-label={t('pages.kanban.texts.cardProperties')}>
          <SelectField label={t('pages.kanban.texts.column')} options={columns.map((x) => ({ value: x.id, label: tc(x.title) }))} value={column} onChange={(v) => v && setColumn(v)} />
          <SelectField label={t('pages.kanban.texts.priority')} options={PRIORITY_OPTIONS} value={c.priority ?? null} onChange={(v) => change({ priority: v ?? undefined })} clearButton placeholder={t('pages.kanban.texts.noPriority')} />
          <DateField label={t('pages.kanban.texts.dueDate')} value={c.due ?? ''} onChange={(v) => change({ due: v || undefined })} />
          <div className="demo-apps-line">
            <Button label={t('pages.kanban.texts.today')} appearance="text" size="small" onClick={() => change({ due: day(0) })} />
            <Button label={t('pages.kanban.texts.tomorrow')} appearance="text" size="small" onClick={() => change({ due: day(1) })} />
            <Button label={t('pages.kanban.texts.n1Week')} appearance="text" size="small" onClick={() => change({ due: day(7) })} />
          </div>
          <MultiSelectField label={t('pages.kanban.texts.assignees')} options={PEOPLE_OPTIONS} value={c.assignees} onChange={(v) => change({ assignees: v })} withSearch />
          <MultiSelectField label={t('pages.kanban.texts.labels')} options={TAGS_OPTIONS} value={c.tags} onChange={(v) => change({ tags: v })} />
          <TextField
            label={t('pages.kanban.texts.attachments')}
            type="number"
            min={0}
            value={String(c.attachments ?? 0)}
            onChange={(v) => change({ attachments: Number(v) || undefined })}
            tooltip={t('pages.kanban.texts.demoOnlyCount')}
          />
        </aside>
      </div>
    </Dialog>
  );
}
