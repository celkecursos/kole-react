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
  /** Marcada como feita (sem isto, vale `status === 'done'`). */
  done?: boolean;
  /** Mostrada como selo quando é "Em andamento" ou "Bloqueada". */
  status?: TaskStatus;
  priority?: Priority;
  /** Data de vencimento (`Date` ou `AAAA-MM-DD`). */
  dueDate?: Date | string;
  tags?: KanbanTag[];
  assignees?: AvatarPerson[];
  subtasks?: SubtaskCount;
}

/** O que `onReorder` recebe além da lista nova. */
export interface TaskReorder<T> {
  task: T;
  from: number;
  to: number;
}

export interface TaskListProps<T extends TaskItem> {
  tasks: T[];
  /** Marcar ou desmarcar como concluída. Sem isto, o círculo não aparece. */
  onComplete?: (tarefa: T, concluida: boolean) => void;
  /** Clicar na tarefa abre o detalhe (ex.: um `Dialog` lateral). */
  onOpen?: (tarefa: T) => void;
  /** Liga o arraste para reordenar; recebe a lista na ordem nova, ao soltar. */
  onReorder?: (tarefas: T[], evento: TaskReorder<T>) => void;
  /** Id da tarefa aberta no detalhe (fica destacada). */
  selected?: string;
  /** Visão e filtros: as tarefas com `false` somem, e a ordem das outras continua valendo ao arrastar. */
  filter?: (tarefa: T) => boolean;
  /** Conteúdo a mais em cada linha, antes dos responsáveis. */
  extra?: (tarefa: T) => ReactNode;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActions?: ReactNode;
  /** Referência de "hoje" para os prazos (padrão: agora). */
  now?: Date;
  /** Nome acessível da lista (padrão: "Tarefas"). */
  label?: string;
  className?: string;
}

const UNICA = 'tarefas';

/**
 * Lista de tarefas: marcar como feita, prioridade, prazo, etiquetas e
 * responsáveis em cada linha; reordena arrastando (mouse, toque e teclado).
 */
export function TaskList<T extends TaskItem>({
  tasks: tarefas,
  onComplete: aoConcluir,
  onOpen: aoAbrir,
  onReorder: aoReordenar,
  selected: selecionada,
  filter: filtro,
  extra,
  loading: carregando = false,
  emptyTitle: vazioTituloProp,
  emptyDescription: vazioDescricao,
  emptyActions: vazioAcoes,
  now: agora,
  label: rotuloProp,
  className,
}: TaskListProps<T>) {
  const tx = useMessages();
  const vazioTitulo = vazioTituloProp ?? tx.listaTarefas.vazioTitulo;
  const rotulo = rotuloProp ?? tx.listaTarefas.rotulo;
  if (carregando)
    return (
      <div className={cx('kl-tasks', className)} aria-busy="true" aria-label={rotulo}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="kl-task kl-task--skeleton">
            <Skeleton format="circle" width="1.25rem" height="1.25rem" />
            <Skeleton width={`${60 - i * 8}%`} />
          </div>
        ))}
      </div>
    );

  const visiveis = filtro ? tarefas.filter(filtro) : tarefas;
  if (!visiveis.length)
    return (
      <div className={cx('kl-tasks', 'kl-tasks--empty', className)}>
        <EmptyState title={vazioTitulo} description={vazioDescricao} icon="list-todo">
          {vazioAcoes}
        </EmptyState>
      </div>
    );

  const linha = (t: T, alca: ReactNode) => {
    const feita = t.done ?? t.status === 'done';
    const situacao = t.status && t.status !== 'open' && t.status !== 'done' ? { ...TASK_STATUSES[t.status], rotulo: tx.kanban[t.status] } : null;
    return (
      <div className={cx('kl-task', feita && 'is-concluida', selecionada === t.id && 'is-selecionada', aoAbrir && 'kl-task--clickable')}>
        {aoReordenar && alca}
        {aoConcluir && (
          <button
            type="button"
            role="checkbox"
            aria-checked={feita}
            className="kl-task-check"
            aria-label={interpolate(tx.listaTarefas.concluida, { nome: t.title })}
            title={feita ? tx.listaTarefas.reabrir : tx.listaTarefas.concluir}
            onClick={() => aoConcluir(t, !feita)}
          >
            <Icon icon={feita ? 'circle-check' : 'circle'} />
          </button>
        )}
        <div className="kl-task-text">
          <span className="kl-task-title">
            {aoAbrir ? (
              <button type="button" className="kl-task-open" onClick={() => aoAbrir(t)} aria-current={selecionada === t.id ? 'true' : undefined}>
                {t.title}
              </button>
            ) : (
              t.title
            )}
          </span>
          {!!(t.tags?.length || situacao || t.subtasks?.total) && (
            <span className="kl-task-under">
              {situacao && <Status label={situacao.rotulo} severity={situacao.severity} icon={situacao.icon} />}
              {!!t.subtasks?.total && (
                <span className="kl-task-sub" title={interpolate(tx.kanban.subtarefasFeitas, { feitas: t.subtasks.done, total: t.subtasks.total })}>
                  <Icon icon="list-checks" />
                  <span aria-hidden="true">
                    {t.subtasks.done}/{t.subtasks.total}
                  </span>
                  <span className="kl-sr">
                    {interpolate(tx.kanban.subtarefasFeitas, { feitas: t.subtasks.done, total: t.subtasks.total })}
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
          {t.dueDate && <DueBadge dueDate={t.dueDate} done={feita} now={agora} />}
          {extra?.(t)}
          {t.assignees && t.assignees.length > 0 && <AvatarGroup people={t.assignees} max={2} size="1.5rem" />}
        </div>
      </div>
    );
  };

  const colunas: DragColumn<T>[] = [{ id: UNICA, title: rotulo, items: tarefas }];
  return (
    <div className={cx('kl-tasks', aoReordenar && 'kl-tasks--draggable', className)}>
      <DragBoard<T>
        columns={colunas}
        onChange={() => {}}
        onDrop={(e) => aoReordenar?.(e.columns[0].items, { task: e.item, from: e.from.index, to: e.to.index })}
        visible={filtro}
        renderItem={linha}
        itemName={(t) => t.title}
      />
    </div>
  );
}
