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
  onChange: (columns: C[]) => void;
  /** From where to where the card went: save it on the server here. */
  onDrop?: (event: ItemDrop<T, C>) => void;
  /** Turns on column dragging by the header handle and reports the new order. */
  onColumnDrop?: (event: ColumnDrop<C>) => void;
  /** Extra destination rule (the columns' `limit` is already respected). */
  canDrop?: (item: T, to: BoardPosition, de: BoardPosition) => boolean;
  /** Draws the card (usually a `KanbanCard`); put the `handle` on it. */
  renderCard: (item: T, handle: ReactNode) => ReactNode;
  /** Card name for screen readers. */
  itemName: (item: T) => string;
  /** Search and filters: cards with `false` disappear, and dragging the others still works. */
  filter?: (item: T) => boolean;
  /** Shows "Adicionar cartão" at the foot of each column; receives the typed title. */
  onCardAdd?: (columnId: string, title: string) => void;
  /** Shows "Adicionar coluna" at the end of the board. */
  onColumnAdd?: (title: string) => void;
  /** Turns on "Renomear" in the column menu (the title becomes a field). */
  onColumnRename?: (columnId: string, title: string) => void;
  /** Turns on "Recolher" in the menu and the expand button on the collapsed column. */
  onColumnCollapse?: (columnId: string, collapsed: boolean) => void;
  /** Turns on "Excluir coluna" in the menu. Ask for confirmation in the app, if you want (`useConfirm`). */
  onColumnDelete?: (columnId: string) => void;
  /** Extra items in each column's menu. */
  columnActions?: (column: C) => DropdownMenuItem[];
  onColumnActionSelect?: (action: string, column: C) => void;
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
function NewText({
  label,
  placeholder,
  confirm,
  multiline,
  onConfirm,
  onCancel,
  keepOpen,
  initial: initial = '',
}: {
  label: string;
  placeholder: string;
  confirm: string;
  multiline?: boolean;
  onConfirm: (text: string) => void;
  onCancel: () => void;
  /** After confirming, clears and stays open (to add several in a row). */
  keepOpen?: boolean;
  initial?: string;
}) {
  const t = useMessages();
  const [text, setText] = useState(initial);
  const ref = useRef<HTMLTextAreaElement & HTMLInputElement>(null);
  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);
  const send = (e?: FormEvent) => {
    e?.preventDefault();
    const t = text.trim();
    if (!t) return;
    onConfirm(t);
    if (keepOpen) setText('');
  };
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onCancel();
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };
  const props = {
    ref,
    className: 'kl-input kl-kanban-new-field',
    value: text,
    placeholder,
    'aria-label': label,
    onChange: (e: { target: { value: string } }) => setText(e.target.value),
    onKeyDown: key,
  };
  return (
    <form className="kl-kanban-new" onSubmit={send}>
      {multiline ? <textarea rows={2} {...props} /> : <input type="text" {...props} />}
      <div className="kl-kanban-new-actions">
        <Button type="submit" label={confirm} size="small" disabled={!text.trim()} />
        <Button label={t.common.cancel} appearance="text" severity="secondary" size="small" onClick={onCancel} />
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
  columns,
  onChange,
  onDrop,
  onColumnDrop,
  canDrop,
  renderCard,
  itemName,
  filter,
  onCardAdd,
  onColumnAdd,
  onColumnRename,
  onColumnCollapse,
  onColumnDelete,
  columnActions,
  onColumnActionSelect,
  columnWidth: columnWidth = '18rem',
  height,
  emptyTitle: emptyTitleProp,
  emptyDescription: emptyDescriptionProp,
  label: labelProp,
  className,
}: KanbanProps<T, C>) {
  const tx = useMessages();
  const language = useLanguage();
  const emptyTitle = emptyTitleProp ?? tx.kanban.emptyTitle;
  const emptyDescription = emptyDescriptionProp ?? tx.kanban.emptyDescription;
  const label = labelProp ?? tx.kanban.board;
  // the column with the open "new card" field, the one being renamed and the new-column field
  const [newCard, setNewCard] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [newColumn, setNewColumn] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  const full = (c: C, ignore?: string) => c.limit !== undefined && c.items.filter((i) => i.id !== ignore).length >= c.limit;

  const canDropWithLimit = (item: T, to: BoardPosition, de: BoardPosition) => {
    const target = columns.find((c) => c.id === to.column);
    if (target && to.column !== de.column && full(target, item.id)) return false;
    return canDrop ? canDrop(item, to, de) : true;
  };

  // returns focus to the button that opened the field, when it closes
  const focus = (selector: string) => window.setTimeout(() => root.current?.querySelector<HTMLElement>(selector)?.focus(), 0);

  const menuOf = (c: C): DropdownMenuItem[] => {
    const items: DropdownMenuItem[] = [];
    if (onColumnRename) items.push({ id: 'renomear', label: tx.common.rename, icon: 'pencil' });
    if (onColumnCollapse) items.push({ id: 'recolher', label: tx.common.collapse, icon: 'chevrons-left' });
    const extras = columnActions?.(c) ?? [];
    if (extras.length) {
      if (items.length) items.push({ type: 'divider' });
      items.push(...extras);
    }
    if (onColumnDelete) {
      if (items.length) items.push({ type: 'divider' });
      items.push({ id: 'excluir', label: tx.kanban.deleteColumn, icon: 'trash-2', destructive: true });
    }
    return items;
  };

  const select = (action: string, c: C) => {
    if (action === 'renomear') setRenaming(c.id);
    else if (action === 'recolher') onColumnCollapse?.(c.id, true);
    else if (action === 'excluir') onColumnDelete?.(c.id);
    else onColumnActionSelect?.(action, c);
  };

  const count = (c: C) => {
    const total = c.items.length;
    const visible = filter ? c.items.filter(filter).length : total;
    const filtered = visible !== total;
    const state = c.limit === undefined ? undefined : total > c.limit ? 'acima' : total === c.limit ? 'cheia' : undefined;
    const text = filtered ? interpolate(tx.attachment.counter, { n: visible, total }) : c.limit !== undefined ? `${total}/${c.limit}` : String(total);
    const description = filtered
      ? interpolate(tx.kanban.visibleCount, { visible, total })
      : `${pluralize(language, total, tx.kanban.cardCount)}${c.limit !== undefined ? `, ${interpolate(tx.kanban.limit, { n: c.limit })}` : ''}`;
    return (
      <span className="kl-kanban-count" data-state={state} title={description}>
        <span aria-hidden="true">{text}</span>
        <span className="kl-sr">{description}</span>
      </span>
    );
  };

  const header = (c: C, handle: ReactNode) => {
    if (c.collapsed)
      return (
        <div className="kl-kanban-head kl-kanban-head--collapsed">
          <button
            type="button"
            className="kl-kanban-expand"
            aria-label={interpolate(tx.kanban.expandColumn, { name: c.title })}
            title={tx.common.expand}
            onClick={() => {
              onColumnCollapse?.(c.id, false);
              focus(`[data-board-column="${CSS.escape(c.id)}"] .kl-kanban-menu button`);
            }}
            disabled={!onColumnCollapse}
          >
            <Icon icon="chevrons-right" />
          </button>
          {handle}
          <h3 className="kl-kanban-title">{c.title}</h3>
          {count(c)}
        </div>
      );
    const menu = menuOf(c);
    return (
      <div className="kl-kanban-head">
        {handle}
        <span className="kl-kanban-dot" aria-hidden="true" />
        {renaming === c.id ? (
          <div className="kl-kanban-rename">
            <NewText
              label={interpolate(tx.kanban.renameColumn, { name: c.title })}
              placeholder={tx.kanban.columnName}
              confirm={tx.common.save}
              initial={c.title}
              onConfirm={(t) => {
                if (t !== c.title) onColumnRename?.(c.id, t);
                setRenaming(null);
                focus(`[data-board-column="${CSS.escape(c.id)}"] .kl-kanban-menu button`);
              }}
              onCancel={() => {
                setRenaming(null);
                focus(`[data-board-column="${CSS.escape(c.id)}"] .kl-kanban-menu button`);
              }}
            />
          </div>
        ) : (
          <>
            <h3 className="kl-kanban-title">{c.title}</h3>
            {count(c)}
            {menu.length > 0 && (
              <DropdownMenu
                className="kl-kanban-menu"
                icon="ellipsis"
                aria-label={interpolate(tx.kanban.columnActions, { name: c.title })}
                tooltip={tx.kanban.columnActionsShort}
                noArrow
                appearance="text"
                severity="secondary"
                size="small"
                align="end"
                items={menu}
                onSelect={(id) => select(id, c)}
              />
            )}
          </>
        )}
      </div>
    );
  };

  const footer = onCardAdd
    ? (c: C) =>
        newCard === c.id ? (
          <NewText
            label={interpolate(tx.kanban.newCardTitle, { name: c.title })}
            placeholder={tx.kanban.cardTitle}
            confirm={tx.common.add}
            multiline
            keepOpen
            onConfirm={(t) => onCardAdd(c.id, t)}
            onCancel={() => {
              setNewCard(null);
              focus(`[data-board-column="${CSS.escape(c.id)}"] .kl-kanban-add`);
            }}
          />
        ) : (
          <button
            type="button"
            className="kl-kanban-add"
            onClick={() => setNewCard(c.id)}
            disabled={full(c)}
            title={full(c) ? interpolate(tx.kanban.atLimit, { n: c.limit ?? 0 }) : undefined}
          >
            <Icon icon="plus" />
            {tx.kanban.addCard}
            <span className="kl-sr">{interpolate(tx.kanban.inColumn, { name: c.title })}</span>
          </button>
        )
    : undefined;

  const newColumnForm = (
    <NewText
      label={tx.kanban.newColumnName}
      placeholder={tx.kanban.columnName}
      confirm={tx.common.add}
      keepOpen
      onConfirm={(t) => onColumnAdd?.(t)}
      onCancel={() => {
        setNewColumn(false);
        focus('.kl-kanban-new-column');
      }}
    />
  );

  const end = onColumnAdd ? (
    <div className="kl-kanban-end">
      {newColumn ? (
        newColumnForm
      ) : (
        <button type="button" className="kl-kanban-new-column" onClick={() => setNewColumn(true)}>
          <Icon icon="plus" />
          {tx.kanban.addColumn}
        </button>
      )}
    </div>
  ) : undefined;

  const style = height ? ({ '--kb-altura': height } as CSSProperties) : undefined;

  if (!columns.length)
    return (
      <div ref={root} className={cx('kl-kanban', 'kl-kanban--empty', className)}>
        <EmptyState title={emptyTitle} description={emptyDescription} icon="square-kanban">
          {onColumnAdd &&
            (newColumn ? (
              <div className="kl-kanban-end">{newColumnForm}</div>
            ) : (
              <Button label={tx.kanban.addColumn} icon="plus" className="kl-kanban-new-column" onClick={() => setNewColumn(true)} />
            ))}
        </EmptyState>
      </div>
    );

  return (
    <div ref={root} className={cx('kl-kanban', height && 'kl-kanban--height', className)} style={style}>
      <DragBoard<T, C>
        columns={columns}
        onChange={onChange}
        onDrop={onDrop}
        canDrop={canDropWithLimit}
        visible={filter}
        renderItem={renderCard}
        itemName={itemName}
        layout="band"
        columnWidth={columnWidth}
        columnHeader={header}
        columnFooter={footer}
        draggableColumns={!!onColumnDrop}
        onColumnDrop={onColumnDrop}
        columnClass={(c) => cx('kl-kanban-column', c.color && `kl-kanban-column--color kl-kanban-color--${c.color}`)}
        end={end}
        label={label}
      />
    </div>
  );
}
