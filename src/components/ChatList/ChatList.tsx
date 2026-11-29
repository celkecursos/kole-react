import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import { normalize } from '../../utils/text';
import { Button } from '../Button/Button';
import { TextField } from '../TextField/TextField';
import { DropdownMenu } from '../DropdownMenu/DropdownMenu';
import { Skeleton } from '../Skeleton/Skeleton';
import './ChatList.css';
import { useLanguage, useMessages } from '../../i18n/context';
import type { Messages } from '../../i18n/pt-BR';
import { dateFormat, type Language, interpolate } from '../../i18n/languages';

export interface ChatItem {
  id: string | number;
  title: string;
  /** Last activity: sets the group (Today, Yesterday, Last 7 days…). */
  date: Date;
  /** Stays in the "Fixadas" group, at the top. */
  pinned?: boolean;
}

export interface ChatListProps {
  items: ChatItem[];
  /** Id of the open chat. */
  active?: ChatItem['id'] | null;
  onSelect: (id: ChatItem['id']) => void;
  /** Shows the "Nova conversa" button. */
  onNew?: () => void;
  /** Turns on "Renomear" in the item menu (inline edit: Enter saves, Esc cancels). */
  onRename?: (id: ChatItem['id'], title: string) => void;
  /** Turns on "Excluir" in the item menu. Confirmation, if any, is up to the app. */
  onDelete?: (id: ChatItem['id']) => void;
  /** Turns on "Fixar"/"Desafixar" in the item menu. */
  onPin?: (id: ChatItem['id'], pinned: boolean) => void;
  /** Search field by title (accent- and case-insensitive). Default: `true`. */
  search?: boolean;
  loading?: boolean;
  /** No chats. */
  emptyText?: string;
  /** Above the list, below the search (e.g. filters). */
  extra?: ReactNode;
  label?: string;
  newLabel?: string;
  /** The groups' "today" (for tests). Default: the current date. */
  today?: Date;
  className?: string;
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** Date group: Today, Yesterday, Last 7 days, Last 30 days or the month ("September 2026"). */
function groupOf(data: Date, today: Date, t: Messages, language: Language): string {
  const days = Math.round((startOfDay(today) - startOfDay(data)) / 86400000);
  if (days <= 0) return t.common.today;
  if (days === 1) return t.common.yesterday;
  if (days < 7) return t.chat.last7Days;
  if (days < 30) return t.chat.last30Days;
  const m = dateFormat(language, { month: 'long', year: 'numeric' }).format(data);
  return m.charAt(0).toUpperCase() + m.slice(1);
}

/**
 * Conversation history of an assistant: "New chat", search and items grouped by
 * date, with rename, pin and delete. The app stores the history; the list shows it and reports.
 */
export function ChatList({
  items,
  active,
  onSelect,
  onNew,
  onRename,
  onDelete,
  onPin,
  search: search = true,
  loading,
  emptyText: emptyTextProp,
  extra,
  label: labelProp,
  newLabel: newLabelProp,
  today: todayProp,
  className,
}: ChatListProps) {
  const tx = useMessages();
  const language = useLanguage();
  const PINNED = tx.chat.pinned;
  const emptyText = emptyTextProp ?? tx.chat.emptyList;
  const label = labelProp ?? tx.chat.list;
  const newLabel = newLabelProp ?? tx.chat.newChat;
  const [term, setTerm] = useState('');
  const [editing, setEditing] = useState<ChatItem['id'] | null>(null);
  const today = todayProp ?? new Date();
  const todayKey = startOfDay(today);

  const groups = useMemo(() => {
    const t = normalize(term.trim());
    const filtered = items.filter((i) => !t || normalize(i.title).includes(t)).sort((a, b) => b.date.getTime() - a.date.getTime());
    const map = new Map<string, ChatItem[]>();
    for (const i of filtered) {
      const g = i.pinned ? PINNED : groupOf(i.date, new Date(todayKey), tx, language);
      if (!map.has(g)) map.set(g, []);
      map.get(g)!.push(i);
    }
    // "Pinned" always on top; the others already come in date order
    return [...map.entries()].sort(([a], [b]) => Number(b === PINNED) - Number(a === PINNED));
  }, [items, term, todayKey, tx, language, PINNED]);

  return (
    <nav className={cx('kl-chat-list', className)} aria-label={label}>
      {(onNew || search) && (
        <div className="kl-chat-list-top">
          {onNew && <Button className="kl-chat-list-new" label={newLabel} icon="square-pen" severity="secondary" appearance="outline" onClick={onNew} />}
          {search && <TextField className="kl-chat-list-search" icon="search" type="search" placeholder={tx.chat.search} aria-label={tx.chat.search} value={term} onChange={setTerm} />}
        </div>
      )}
      {extra}
      <div className="kl-chat-list-scroll">
        {loading ? (
          <div className="kl-chat-list-loading" aria-busy="true">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} height="2rem" />
            ))}
          </div>
        ) : groups.length === 0 ? (
          <p className="kl-chat-list-empty">{term.trim() ? interpolate(tx.chat.nothingFound, { term: term.trim() }) : emptyText}</p>
        ) : (
          groups.map(([group, list]) => (
            <section key={group} className="kl-chat-list-group" aria-label={group}>
              <h3 className="kl-chat-list-group-title">{group}</h3>
              <ul className="kl-chat-list-items">
                {list.map((item) => (
                  <Item
                    key={item.id}
                    item={item}
                    active={item.id === active}
                    editing={editing === item.id}
                    onSelect={() => onSelect(item.id)}
                    onRenameStart={onRename ? () => setEditing(item.id) : undefined}
                    onRename={(title) => {
                      setEditing(null);
                      if (title && title !== item.title) onRename?.(item.id, title);
                    }}
                    onDelete={onDelete && (() => onDelete(item.id))}
                    onPin={onPin && (() => onPin(item.id, !item.pinned))}
                  />
                ))}
              </ul>
            </section>
          ))
        )}
      </div>
    </nav>
  );
}

interface ItemProps {
  item: ChatItem;
  active: boolean;
  editing: boolean;
  onSelect: () => void;
  onRenameStart?: () => void;
  /** New title (trimmed), or `''` to cancel. */
  onRename: (title: string) => void;
  onDelete?: () => void;
  onPin?: () => void;
}

function Item({ item, active, editing, onSelect, onRenameStart, onRename, onDelete, onPin }: ItemProps) {
  const tx = useMessages();
  const [draft, setDraft] = useState(item.title);
  const field = useRef<HTMLInputElement>(null);
  const buttonNode = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);

  useEffect(() => {
    if (editing) {
      setDraft(item.title);
      field.current?.focus();
      field.current?.select();
    } else if (restoreFocus.current) {
      restoreFocus.current = false;
      buttonNode.current?.focus();
    }
  }, [editing]); // eslint-disable-line react-hooks/exhaustive-deps

  const finish = (save: boolean) => {
    restoreFocus.current = true;
    onRename(save ? draft.trim() : '');
  };
  const keyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      finish(true);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      finish(false);
    }
  };

  const actions = [
    onRenameStart && { id: 'renomear', label: tx.common.rename, icon: 'pencil' },
    onPin && { id: 'fixar', label: item.pinned ? tx.chat.unpin : tx.chat.pin, icon: 'pin' },
    onDelete && { id: 'excluir', label: tx.common.delete, icon: 'trash-2', destructive: true },
  ].filter((a): a is NonNullable<typeof a> => !!a);

  return (
    <li className={cx('kl-chat-list-item', active && 'is-active', editing && 'is-editing')}>
      {editing ? (
        <input
          ref={field}
          className="kl-chat-list-rename"
          value={draft}
          aria-label={interpolate(tx.chat.newName, { name: item.title })}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={keyDown}
          onBlur={() => finish(true)}
        />
      ) : (
        <button ref={buttonNode} type="button" className="kl-chat-list-open" aria-current={active ? 'page' : undefined} onClick={onSelect} title={item.title}>
          {item.pinned && <Icon icon="pin" className="kl-chat-list-pin" />}
          <span className="kl-chat-list-title">{item.title}</span>
        </button>
      )}
      {!editing && actions.length > 0 && (
        <DropdownMenu
          className="kl-chat-list-menu"
          icon="ellipsis"
          aria-label={interpolate(tx.common.optionsFor, { name: item.title })}
          tooltip={tx.common.options}
          severity="secondary"
          appearance="text"
          size="small"
          noArrow
          align="end"
          items={actions}
          onSelect={(id) => {
            if (id === 'renomear') onRenameStart?.();
            else if (id === 'fixar') onPin?.();
            else if (id === 'excluir') onDelete?.();
          }}
        />
      )}
    </li>
  );
}
