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
  /** Resumo em até duas linhas. */
  description?: string;
  /** Imagem do topo: URL ou um elemento pronto. */
  cover?: string | ReactNode;
  tags?: KanbanTag[];
  priority?: Priority;
  /** Data de vencimento (`Date` ou `AAAA-MM-DD`). */
  dueDate?: Date | string;
  /** Concluído: o prazo fica verde, sem "Atrasado". */
  done?: boolean;
  subtasks?: SubtaskCount;
  attachments?: number;
  comments?: number;
  assignees?: AvatarPerson[];
  /** Faixa colorida na borda esquerda. */
  color?: KanbanColor;
  /** Espaço livre abaixo do título (ex.: valor e empresa de um negócio no CRM). */
  extra?: ReactNode;
  /** Botão de arrastar, recebido do `Kanban`/`DragBoard`. */
  handle?: ReactNode;
  /** Botões no canto superior (ex.: um `DropdownMenu` de ações). */
  actions?: ReactNode;
  /** Clicar no cartão (ou Enter no título) abre o detalhe. */
  onOpen?: () => void;
  /** Referência de "hoje" para o prazo (padrão: agora). */
  now?: Date;
  className?: string;
}

/** Cartão de kanban: capa, etiquetas, título, prioridade, prazo, subtarefas, contadores e responsáveis. */
export function KanbanCard({
  title: titulo,
  description: descricao,
  cover: capa,
  tags: etiquetas,
  priority: prioridade,
  dueDate: vencimento,
  done: concluido = false,
  subtasks: subtarefas,
  attachments: anexos,
  comments: comentarios,
  assignees: responsaveis,
  color: cor,
  extra,
  handle: alca,
  actions: acoes,
  onOpen: aoAbrir,
  now: agora,
  className,
}: KanbanCardProps) {
  const t = useMessages();
  const idioma = useLanguage();
  const temFerramentas = !!(alca || acoes);
  const temRodape = !!(prioridade || vencimento || anexos || comentarios || responsaveis?.length);
  return (
    <article
      className={cx('kl-kanban-card', cor && `kl-kanban-card--color kl-kanban-color--${cor}`, aoAbrir && 'kl-kanban-card--clickable', concluido && 'is-concluido', className)}
    >
      {capa && (
        // a capa também abre o detalhe no clique (o botão acessível é o título)
        <div className="kl-kanban-card-cover" onClick={aoAbrir}>{typeof capa === 'string' ? <img src={capa} alt="" loading="lazy" /> : capa}</div>
      )}
      <div className={cx('kl-kanban-card-body', temFerramentas && 'kl-kanban-card-body--tool')}>
        {etiquetas && etiquetas.length > 0 && (
          <div className="kl-kanban-card-tags">
            {etiquetas.map((e) => (
              <Tag key={e.label} label={e.label} color={e.color} />
            ))}
          </div>
        )}
        <h4 className="kl-kanban-card-title">
          {aoAbrir ? (
            <button type="button" className="kl-kanban-card-open" onClick={aoAbrir}>
              {titulo}
            </button>
          ) : (
            titulo
          )}
        </h4>
        {descricao && <p className="kl-kanban-card-desc">{descricao}</p>}
        {extra && <div className="kl-kanban-card-extra">{extra}</div>}
        {subtarefas && subtarefas.total > 0 && (
          <div className="kl-kanban-card-sub" title={interpolate(t.kanban.subtarefasFeitas, { feitas: subtarefas.done, total: subtarefas.total })}>
            <span className="kl-kanban-card-sub-num">
              <Icon icon="list-checks" />
              <span aria-hidden="true">
                {subtarefas.done}/{subtarefas.total}
              </span>
              <span className="kl-sr">
                {interpolate(t.kanban.subtarefasFeitas, { feitas: subtarefas.done, total: subtarefas.total })}
              </span>
            </span>
            <Progress
              value={subtarefas.done}
              max={subtarefas.total}
              height="xs"
              color={subtarefas.done >= subtarefas.total ? 'success' : 'primary'}
              label={t.kanban.subtarefas}
            />
          </div>
        )}
        {temRodape && (
          <div className="kl-kanban-card-footer">
            {prioridade && <PriorityBadge priority={prioridade} />}
            {vencimento && <DueBadge dueDate={vencimento} done={concluido} now={agora} />}
            {!!anexos && (
              <span className="kl-kanban-card-cont" title={pluralize(idioma, anexos, t.kanban.anexos)}>
                <Icon icon="paperclip" />
                <span aria-hidden="true">{anexos}</span>
                <span className="kl-sr">{pluralize(idioma, anexos, t.kanban.anexos)}</span>
              </span>
            )}
            {!!comentarios && (
              <span className="kl-kanban-card-cont" title={pluralize(idioma, comentarios, t.kanban.comentarios)}>
                <Icon icon="message-square" />
                <span aria-hidden="true">{comentarios}</span>
                <span className="kl-sr">{pluralize(idioma, comentarios, t.kanban.comentarios)}</span>
              </span>
            )}
            {responsaveis && responsaveis.length > 0 && <AvatarGroup people={responsaveis} className="kl-kanban-card-people" size="1.5rem" />}
          </div>
        )}
        {temFerramentas && (
          <div className="kl-kanban-card-tool">
            {acoes}
            {alca}
          </div>
        )}
      </div>
    </article>
  );
}
