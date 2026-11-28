import type { IconProp } from '../../utils/Icon';
import type { Severity } from '../../utils/types';

/** Column and tag colors: severity tokens, the brand and the chart series. */
export type KanbanColor = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'accent' | 'neutral' | 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5' | 'chart-6';

/** Card or task priority. Use only the levels you need (e.g. low, medium and high). */
export type Priority = 'low' | 'medium' | 'high' | 'critical';

/** Labels in pt-BR (components use the active language's dictionary: `messages.kanban`). */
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

/** Status of a task (the kanban column, when it's grouped by status). */
export type TaskStatus = 'open' | 'in-progress' | 'locked' | 'done';

/** Labels in pt-BR (components use the active language's dictionary: `messages.kanban`). */
export const TASK_STATUSES: Record<TaskStatus, { label: string; severity: Severity; icon: IconProp }> = {
  open: { label: 'Aberta', severity: 'neutral', icon: 'circle' },
  'in-progress': { label: 'Em andamento', severity: 'info', icon: 'play' },
  locked: { label: 'Bloqueada', severity: 'danger', icon: 'lock' },
  done: { label: 'Concluída', severity: 'success', icon: 'circle-check' },
};

/** Key of each priority's text in `messages.kanban`. */
export const CHAVE_PRIORIDADE = { low: 'prioridadeBaixa', medium: 'prioridadeMedia', high: 'prioridadeAlta', critical: 'prioridadeCritica' } as const;

/** Subtasks done and total (the card shows the progress bar). */
export interface SubtaskCount {
  done: number;
  total: number;
}
