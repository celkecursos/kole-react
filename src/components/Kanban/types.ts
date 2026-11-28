import type { IconProp } from '../../utils/Icon';
import type { Severity } from '../../utils/types';

/** Cores de coluna e etiqueta: tokens de severidade, a marca e as séries de gráfico. */
export type KanbanColor = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'accent' | 'neutral' | 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5' | 'chart-6';

/** Prioridade de cartão ou tarefa. Use só os níveis de que precisa (ex.: baixa, média e alta). */
export type Priority = 'low' | 'medium' | 'high' | 'critical';

/** Rótulos em pt-BR (os componentes usam o dicionário do idioma ativo: `messages.kanban`). */
export const PRIORITIES: Record<Priority, { label: string; severity: Severity }> = {
  low: { label: 'Baixa', severity: 'neutral' },
  medium: { label: 'Média', severity: 'info' },
  high: { label: 'Alta', severity: 'warning' },
  critical: { label: 'Crítica', severity: 'danger' },
};

export interface KanbanTag {
  label: string;
  color?: KanbanColor;
}

/** Situação de uma tarefa (a coluna do kanban, quando ele é agrupado por situação). */
export type TaskStatus = 'open' | 'in-progress' | 'locked' | 'done';

/** Rótulos em pt-BR (os componentes usam o dicionário do idioma ativo: `messages.kanban`). */
export const TASK_STATUSES: Record<TaskStatus, { label: string; severity: Severity; icon: IconProp }> = {
  open: { label: 'Aberta', severity: 'neutral', icon: 'circle' },
  'in-progress': { label: 'Em andamento', severity: 'info', icon: 'play' },
  locked: { label: 'Bloqueada', severity: 'danger', icon: 'lock' },
  done: { label: 'Concluída', severity: 'success', icon: 'circle-check' },
};

/** Chave do texto de cada prioridade em `messages.kanban`. */
export const CHAVE_PRIORIDADE = { low: 'prioridadeBaixa', medium: 'prioridadeMedia', high: 'prioridadeAlta', critical: 'prioridadeCritica' } as const;

/** Subtarefas feitas e total (o cartão mostra a barra de progresso). */
export interface SubtaskCount {
  done: number;
  total: number;
}
