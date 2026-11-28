import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import { Button } from '../Button/Button';
import { DropdownMenu, type DropdownMenuItem } from '../DropdownMenu/DropdownMenu';
import {
  DragBoard,
  type DragColumn,
  type BoardPosition,
  type ColumnDrop,
  type ItemDrop,
} from '../DragBoard/DragBoard';
import { EmptyState } from '../EmptyState/EmptyState';
import type { KanbanColor } from './types';
import './Parts.css';
import './Kanban.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { interpolate, pluralize } from '../../i18n/languages';

export interface KanbanColumn<T> extends DragColumn<T> {
  title: string;
  /** Stripe on top and a dot next to the title. */
  color?: KanbanColor;
  /** Maximum number of cards (WIP): a full column accepts no more and the count turns orange. */
  limit?: number;
}

export interface KanbanProps<T extends { id: string }, C extends KanbanColumn<T> = KanbanColumn<T>> {
  /** Columns with the cards; extra fields come back in `onChange`. */
  columns: (KanbanColumn<T> & C)[];
  /** The columns in the new order (when a card or a column is dropped). */
  onChange: (colunas: C[]) => void;
  /** From where to where the card went: save it on the server here. */
  onDrop?: (evento: ItemDrop<T, C>) => void;
  /** Turns on column dragging by the header handle and reports the new order. */
  onColumnDrop?: (evento: ColumnDrop<C>) => void;
  /** Extra destination rule (the columns' `limit` is already respected). */
  canDrop?: (item: T, para: BoardPosition, de: BoardPosition) => boolean;
  /** Draws the card (usually a `KanbanCard`); put the `handle` on it. */
  renderCard: (item: T, alca: ReactNode) => ReactNode;
  /** Card name for screen readers. */
  itemName: (item: T) => string;
  /** Search and filters: cards with `false` disappear, and dragging the others still works. */
  filter?: (item: T) => boolean;
  /** Shows "Adicionar cartão" at the foot of each column; receives the typed title. */
  onCardAdd?: (colunaId: string, titulo: string) => void;
  /** Shows "Adicionar coluna" at the end of the board. */
  onColumnAdd?: (titulo: string) => void;
  /** Turns on "Renomear" in the column menu (the title becomes a field). */
  onColumnRename?: (colunaId: string, titulo: string) => void;
  /** Turns on "Recolher" in the menu and the expand button on the collapsed column. */
  onColumnCollapse?: (colunaId: string, recolhida: boolean) => void;
  /** Turns on "Excluir coluna" in the menu. Ask for confirmation in the app, if you want (`useConfirm`). */
  onColumnDelete?: (colunaId: string) => void;
  /** Extra items in each column's menu. */
  columnActions?: (coluna: C) => DropdownMenuItem[];
  onColumnActionSelect?: (acao: string, coluna: C) => void;
  /** Width of each column (default: `18rem`). */
  columnWidth?: string;
  /** Fixed board height (e.g. `calc(100dvh - 14rem)`): each column scrolls inside. */
  height?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  /** Accessible name of the board (default: "Quadro"). */
  label?: string;
  className?: string;
}

/** Single-line (or multi-line) field that confirms with Enter and gives up with Esc. */
function NovoTexto({
  label: rotulo,
  placeholder,
  confirmar,
  multilinha,
  aoConfirmar,
  onCancel: aoCancelar,
  manterAberto,
  inicial = '',
}: {
  label: string;
  placeholder: string;
  confirmar: string;
  multilinha?: boolean;
  aoConfirmar: (texto: string) => void;
  onCancel: () => void;
  /** After confirming, clears and stays open (to add several in a row). */
  manterAberto?: boolean;
  inicial?: string;
}) {
  const t = useMessages();
  const [texto, setTexto] = useState(inicial);
  const ref = useRef<HTMLTextAreaElement & HTMLInputElement>(null);
  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);
  const enviar = (e?: FormEvent) => {
    e?.preventDefault();
    const t = texto.trim();
    if (!t) return;
    aoConfirmar(t);
    if (manterAberto) setTexto('');
  };
  const tecla = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      aoCancelar();
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      enviar();
    }
  };
  const props = {
    ref,
    className: 'kl-input kl-kanban-new-field',
    value: texto,
    placeholder,
    'aria-label': rotulo,
    onChange: (e: { target: { value: string } }) => setTexto(e.target.value),
    onKeyDown: tecla,
  };
  return (
    <form className="kl-kanban-new" onSubmit={enviar}>
      {multilinha ? <textarea rows={2} {...props} /> : <input type="text" {...props} />}
      <div className="kl-kanban-new-actions">
        <Button type="submit" label={confirmar} size="small" disabled={!texto.trim()} />
        <Button label={t.comum.cancelar} appearance="text" severity="secondary" size="small" onClick={aoCancelar} />
      </div>
    </form>
  );
}

/**
 * Kanban board: columns with a header (color, count, limit, menu to
 * rename, collapse and delete), cards that drag between columns,
 * "Add card", "Add column" and horizontal scrolling. Built
 * on `DragBoard`: mouse, touch and keyboard.
 */
export function Kanban<T extends { id: string }, C extends KanbanColumn<T> = KanbanColumn<T>>({
  columns: colunas,
  onChange: aoMudar,
  onDrop: aoSoltar,
  onColumnDrop: aoSoltarColuna,
  canDrop: podeSoltar,
  renderCard: renderCartao,
  itemName: nomeItem,
  filter: filtro,
  onCardAdd: aoAdicionarCartao,
  onColumnAdd: aoAdicionarColuna,
  onColumnRename: aoRenomearColuna,
  onColumnCollapse: aoRecolherColuna,
  onColumnDelete: aoExcluirColuna,
  columnActions: acoesColuna,
  onColumnActionSelect: aoEscolherAcaoColuna,
  columnWidth: larguraColuna = '18rem',
  height: altura,
  emptyTitle: vazioTituloProp,
  emptyDescription: vazioDescricaoProp,
  label: rotuloProp,
  className,
}: KanbanProps<T, C>) {
  const tx = useMessages();
  const idioma = useLanguage();
  const vazioTitulo = vazioTituloProp ?? tx.kanban.vazioTitulo;
  const vazioDescricao = vazioDescricaoProp ?? tx.kanban.vazioDescricao;
  const rotulo = rotuloProp ?? tx.kanban.quadro;
  // the column with the open "new card" field, the one being renamed and the new-column field
  const [novoCartao, setNovoCartao] = useState<string | null>(null);
  const [renomeando, setRenomeando] = useState<string | null>(null);
  const [novaColuna, setNovaColuna] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);

  const cheia = (c: C, ignorar?: string) => c.limit !== undefined && c.items.filter((i) => i.id !== ignorar).length >= c.limit;

  const podeSoltarComLimite = (item: T, para: BoardPosition, de: BoardPosition) => {
    const alvo = colunas.find((c) => c.id === para.column);
    if (alvo && para.column !== de.column && cheia(alvo, item.id)) return false;
    return podeSoltar ? podeSoltar(item, para, de) : true;
  };

  // returns focus to the button that opened the field, when it closes
  const focar = (seletor: string) => window.setTimeout(() => raiz.current?.querySelector<HTMLElement>(seletor)?.focus(), 0);

  const menuDe = (c: C): DropdownMenuItem[] => {
    const itens: DropdownMenuItem[] = [];
    if (aoRenomearColuna) itens.push({ id: 'renomear', label: tx.comum.renomear, icon: 'pencil' });
    if (aoRecolherColuna) itens.push({ id: 'recolher', label: tx.comum.recolher, icon: 'chevrons-left' });
    const extras = acoesColuna?.(c) ?? [];
    if (extras.length) {
      if (itens.length) itens.push({ type: 'divider' });
      itens.push(...extras);
    }
    if (aoExcluirColuna) {
      if (itens.length) itens.push({ type: 'divider' });
      itens.push({ id: 'excluir', label: tx.kanban.excluirColuna, icon: 'trash-2', destructive: true });
    }
    return itens;
  };

  const escolher = (acao: string, c: C) => {
    if (acao === 'renomear') setRenomeando(c.id);
    else if (acao === 'recolher') aoRecolherColuna?.(c.id, true);
    else if (acao === 'excluir') aoExcluirColuna?.(c.id);
    else aoEscolherAcaoColuna?.(acao, c);
  };

  const contagem = (c: C) => {
    const total = c.items.length;
    const visiveis = filtro ? c.items.filter(filtro).length : total;
    const filtrado = visiveis !== total;
    const estado = c.limit === undefined ? undefined : total > c.limit ? 'acima' : total === c.limit ? 'cheia' : undefined;
    const texto = filtrado ? interpolate(tx.anexo.contador, { n: visiveis, total }) : c.limit !== undefined ? `${total}/${c.limit}` : String(total);
    const descricao = filtrado
      ? interpolate(tx.kanban.visiveis, { visiveis, total })
      : `${pluralize(idioma, total, tx.kanban.cartoes)}${c.limit !== undefined ? `, ${interpolate(tx.kanban.limite, { n: c.limit })}` : ''}`;
    return (
      <span className="kl-kanban-count" data-state={estado} title={descricao}>
        <span aria-hidden="true">{texto}</span>
        <span className="kl-sr">{descricao}</span>
      </span>
    );
  };

  const cabecalho = (c: C, alca: ReactNode) => {
    if (c.collapsed)
      return (
        <div className="kl-kanban-head kl-kanban-head--collapsed">
          <button
            type="button"
            className="kl-kanban-expand"
            aria-label={interpolate(tx.kanban.expandirColuna, { nome: c.title })}
            title={tx.comum.expandir}
            onClick={() => {
              aoRecolherColuna?.(c.id, false);
              focar(`[data-board-column="${CSS.escape(c.id)}"] .kl-kanban-menu button`);
            }}
            disabled={!aoRecolherColuna}
          >
            <Icon icon="chevrons-right" />
          </button>
          {alca}
          <h3 className="kl-kanban-title">{c.title}</h3>
          {contagem(c)}
        </div>
      );
    const menu = menuDe(c);
    return (
      <div className="kl-kanban-head">
        {alca}
        <span className="kl-kanban-dot" aria-hidden="true" />
        {renomeando === c.id ? (
          <div className="kl-kanban-rename">
            <NovoTexto
              label={interpolate(tx.kanban.novoNomeColuna, { nome: c.title })}
              placeholder={tx.kanban.nomeColuna}
              confirmar={tx.comum.salvar}
              inicial={c.title}
              aoConfirmar={(t) => {
                if (t !== c.title) aoRenomearColuna?.(c.id, t);
                setRenomeando(null);
                focar(`[data-board-column="${CSS.escape(c.id)}"] .kl-kanban-menu button`);
              }}
              onCancel={() => {
                setRenomeando(null);
                focar(`[data-board-column="${CSS.escape(c.id)}"] .kl-kanban-menu button`);
              }}
            />
          </div>
        ) : (
          <>
            <h3 className="kl-kanban-title">{c.title}</h3>
            {contagem(c)}
            {menu.length > 0 && (
              <DropdownMenu
                className="kl-kanban-menu"
                icon="ellipsis"
                aria-label={interpolate(tx.kanban.acoesColuna, { nome: c.title })}
                tooltip={tx.kanban.acoesColunaCurto}
                noArrow
                appearance="text"
                severity="secondary"
                size="small"
                align="end"
                items={menu}
                onSelect={(id) => escolher(id, c)}
              />
            )}
          </>
        )}
      </div>
    );
  };

  const rodape = aoAdicionarCartao
    ? (c: C) =>
        novoCartao === c.id ? (
          <NovoTexto
            label={interpolate(tx.kanban.tituloNovoCartao, { nome: c.title })}
            placeholder={tx.kanban.tituloCartao}
            confirmar={tx.comum.adicionar}
            multilinha
            manterAberto
            aoConfirmar={(t) => aoAdicionarCartao(c.id, t)}
            onCancel={() => {
              setNovoCartao(null);
              focar(`[data-board-column="${CSS.escape(c.id)}"] .kl-kanban-add`);
            }}
          />
        ) : (
          <button
            type="button"
            className="kl-kanban-add"
            onClick={() => setNovoCartao(c.id)}
            disabled={cheia(c)}
            title={cheia(c) ? interpolate(tx.kanban.noLimite, { n: c.limit ?? 0 }) : undefined}
          >
            <Icon icon="plus" />
            {tx.kanban.adicionarCartao}
            <span className="kl-sr">{interpolate(tx.kanban.emColuna, { nome: c.title })}</span>
          </button>
        )
    : undefined;

  const formNovaColuna = (
    <NovoTexto
      label={tx.kanban.nomeNovaColuna}
      placeholder={tx.kanban.nomeColuna}
      confirmar={tx.comum.adicionar}
      manterAberto
      aoConfirmar={(t) => aoAdicionarColuna?.(t)}
      onCancel={() => {
        setNovaColuna(false);
        focar('.kl-kanban-new-column');
      }}
    />
  );

  const fim = aoAdicionarColuna ? (
    <div className="kl-kanban-end">
      {novaColuna ? (
        formNovaColuna
      ) : (
        <button type="button" className="kl-kanban-new-column" onClick={() => setNovaColuna(true)}>
          <Icon icon="plus" />
          {tx.kanban.adicionarColuna}
        </button>
      )}
    </div>
  ) : undefined;

  const estilo = altura ? ({ '--kb-altura': altura } as CSSProperties) : undefined;

  if (!colunas.length)
    return (
      <div ref={raiz} className={cx('kl-kanban', 'kl-kanban--empty', className)}>
        <EmptyState title={vazioTitulo} description={vazioDescricao} icon="square-kanban">
          {aoAdicionarColuna &&
            (novaColuna ? (
              <div className="kl-kanban-end">{formNovaColuna}</div>
            ) : (
              <Button label={tx.kanban.adicionarColuna} icon="plus" className="kl-kanban-new-column" onClick={() => setNovaColuna(true)} />
            ))}
        </EmptyState>
      </div>
    );

  return (
    <div ref={raiz} className={cx('kl-kanban', altura && 'kl-kanban--height', className)} style={estilo}>
      <DragBoard<T, C>
        columns={colunas}
        onChange={aoMudar}
        onDrop={aoSoltar}
        canDrop={podeSoltarComLimite}
        visible={filtro}
        renderItem={renderCartao}
        itemName={nomeItem}
        layout="band"
        columnWidth={larguraColuna}
        columnHeader={cabecalho}
        columnFooter={rodape}
        draggableColumns={!!aoSoltarColuna}
        onColumnDrop={aoSoltarColuna}
        columnClass={(c) => cx('kl-kanban-column', c.color && `kl-kanban-column--color kl-kanban-color--${c.color}`)}
        end={fim}
        label={rotulo}
      />
    </div>
  );
}
