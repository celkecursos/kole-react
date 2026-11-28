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
  /** Só a bandeira colorida (o nome fica para o leitor de tela e a dica). */
  compact?: boolean;
  className?: string;
}

/** Bandeira com o nível de prioridade: baixa, média, alta ou crítica. */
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
  /** Data de vencimento (`Date` ou `AAAA-MM-DD`). */
  dueDate: Date | string;
  /** Concluído: mostra a data em verde, sem "Atrasado". */
  done?: boolean;
  /** Dias antes do vencimento em que vira "em breve" (padrão: 2). */
  soonDays?: number;
  /** Referência de "hoje" (padrão: agora). */
  now?: Date;
  className?: string;
}

const COR_PRAZO: Record<string, BadgeColor> = { overdue: 'danger', today: 'warning', soon: 'warning', 'on-time': 'neutral' };

/** Vencimento com cor pela situação: atrasado, hoje, em breve ou no prazo. */
export function DueBadge({ dueDate: vencimento, done: concluido = false, soonDays: emBreve, now: agora = new Date(), className }: DueBadgeProps) {
  const t = useMessages();
  const idioma = useLanguage();
  const p = dueStatus(vencimento, agora, emBreve, idioma);
  // concluído: o atraso não importa mais, fica só a data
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
  /** Cor do ponto e do fundo (padrão: `neutral`). */
  color?: KanbanColor;
  className?: string;
}

/** Etiqueta colorida de cartão e tarefa ("Design", "Urgente"…). */
export function Tag({ label: rotulo, color: cor = 'neutral', className }: TagProps) {
  return (
    <span className={cx('kl-tag', `kl-kanban-color--${cor}`, className)}>
      <span className="kl-tag-dot" aria-hidden="true" />
      {rotulo}
    </span>
  );
}
