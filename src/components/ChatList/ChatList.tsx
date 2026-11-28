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
  onRename?: (id: ChatItem['id'], titulo: string) => void;
  /** Turns on "Excluir" in the item menu. Confirmation, if any, is up to the app. */
  onDelete?: (id: ChatItem['id']) => void;
  /** Turns on "Fixar"/"Desafixar" in the item menu. */
  onPin?: (id: ChatItem['id'], fixada: boolean) => void;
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

const meiaNoite = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** Date group: Today, Yesterday, Last 7 days, Last 30 days or the month ("September 2026"). */
function grupoDe(data: Date, hoje: Date, t: Messages, idioma: Language): string {
  const dias = Math.round((meiaNoite(hoje) - meiaNoite(data)) / 86400000);
  if (dias <= 0) return t.comum.hoje;
  if (dias === 1) return t.comum.ontem;
  if (dias < 7) return t.conversa.ultimos7;
  if (dias < 30) return t.conversa.ultimos30;
  const m = dateFormat(idioma, { month: 'long', year: 'numeric' }).format(data);
  return m.charAt(0).toUpperCase() + m.slice(1);
}

/**
 * Conversation history of an assistant: "New chat", search and items grouped by
 * date, with rename, pin and delete. The app stores the history; the list shows it and reports.
 */
export function ChatList({
  items: itens,
  active: ativa,
  onSelect: aoEscolher,
  onNew: aoNova,
  onRename: aoRenomear,
  onDelete: aoExcluir,
  onPin: aoFixar,
  search: busca = true,
  loading: carregando,
  emptyText: textoVazioProp,
  extra,
  label: rotuloProp,
  newLabel: rotuloNovaProp,
  today: hojeProp,
  className,
}: ChatListProps) {
  const tx = useMessages();
  const idioma = useLanguage();
  const FIXADAS = tx.conversa.fixadas;
  const textoVazio = textoVazioProp ?? tx.conversa.vazia;
  const rotulo = rotuloProp ?? tx.conversa.lista;
  const rotuloNova = rotuloNovaProp ?? tx.conversa.nova;
  const [termo, setTermo] = useState('');
  const [editando, setEditando] = useState<ChatItem['id'] | null>(null);
  const hoje = hojeProp ?? new Date();
  const chaveHoje = meiaNoite(hoje);

  const grupos = useMemo(() => {
    const t = normalize(termo.trim());
    const filtrados = itens.filter((i) => !t || normalize(i.title).includes(t)).sort((a, b) => b.date.getTime() - a.date.getTime());
    const mapa = new Map<string, ChatItem[]>();
    for (const i of filtrados) {
      const g = i.pinned ? FIXADAS : grupoDe(i.date, new Date(chaveHoje), tx, idioma);
      if (!mapa.has(g)) mapa.set(g, []);
      mapa.get(g)!.push(i);
    }
    // "Pinned" always on top; the others already come in date order
    return [...mapa.entries()].sort(([a], [b]) => Number(b === FIXADAS) - Number(a === FIXADAS));
  }, [itens, termo, chaveHoje, tx, idioma, FIXADAS]);

  return (
    <nav className={cx('kl-chat-list', className)} aria-label={rotulo}>
      {(aoNova || busca) && (
        <div className="kl-chat-list-top">
          {aoNova && <Button className="kl-chat-list-new" label={rotuloNova} icon="square-pen" severity="secondary" appearance="outline" onClick={aoNova} />}
          {busca && <TextField className="kl-chat-list-search" icon="search" type="search" placeholder={tx.conversa.buscar} aria-label={tx.conversa.buscar} value={termo} onChange={setTermo} />}
        </div>
      )}
      {extra}
      <div className="kl-chat-list-scroll">
        {carregando ? (
          <div className="kl-chat-list-loading" aria-busy="true">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} height="2rem" />
            ))}
          </div>
        ) : grupos.length === 0 ? (
          <p className="kl-chat-list-empty">{termo.trim() ? interpolate(tx.conversa.nadaEncontrado, { termo: termo.trim() }) : textoVazio}</p>
        ) : (
          grupos.map(([grupo, lista]) => (
            <section key={grupo} className="kl-chat-list-group" aria-label={grupo}>
              <h3 className="kl-chat-list-group-title">{grupo}</h3>
              <ul className="kl-chat-list-items">
                {lista.map((item) => (
                  <Item
                    key={item.id}
                    item={item}
                    active={item.id === ativa}
                    editando={editando === item.id}
                    onSelect={() => aoEscolher(item.id)}
                    aoComecarRenomear={aoRenomear ? () => setEditando(item.id) : undefined}
                    onRename={(titulo) => {
                      setEditando(null);
                      if (titulo && titulo !== item.title) aoRenomear?.(item.id, titulo);
                    }}
                    onDelete={aoExcluir && (() => aoExcluir(item.id))}
                    onPin={aoFixar && (() => aoFixar(item.id, !item.pinned))}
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
  editando: boolean;
  onSelect: () => void;
  aoComecarRenomear?: () => void;
  /** New title (trimmed), or `''` to cancel. */
  onRename: (titulo: string) => void;
  onDelete?: () => void;
  onPin?: () => void;
}

function Item({ item, active: ativo, editando, onSelect: aoEscolher, aoComecarRenomear, onRename: aoRenomear, onDelete: aoExcluir, onPin: aoFixar }: ItemProps) {
  const tx = useMessages();
  const [rascunho, setRascunho] = useState(item.title);
  const campo = useRef<HTMLInputElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const voltarFoco = useRef(false);

  useEffect(() => {
    if (editando) {
      setRascunho(item.title);
      campo.current?.focus();
      campo.current?.select();
    } else if (voltarFoco.current) {
      voltarFoco.current = false;
      botao.current?.focus();
    }
  }, [editando]); // eslint-disable-line react-hooks/exhaustive-deps

  const terminar = (salvar: boolean) => {
    voltarFoco.current = true;
    aoRenomear(salvar ? rascunho.trim() : '');
  };
  const teclar = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      terminar(true);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      terminar(false);
    }
  };

  const acoes = [
    aoComecarRenomear && { id: 'renomear', rotulo: tx.comum.renomear, icone: 'pencil' },
    aoFixar && { id: 'fixar', rotulo: item.pinned ? tx.conversa.desafixar : tx.conversa.fixar, icone: 'pin' },
    aoExcluir && { id: 'excluir', rotulo: tx.comum.excluir, icone: 'trash-2', destrutivo: true },
  ].filter((a): a is NonNullable<typeof a> => !!a);

  return (
    <li className={cx('kl-chat-list-item', ativo && 'is-ativo', editando && 'is-editando')}>
      {editando ? (
        <input
          ref={campo}
          className="kl-chat-list-rename"
          value={rascunho}
          aria-label={interpolate(tx.conversa.novoNome, { nome: item.title })}
          onChange={(e) => setRascunho(e.target.value)}
          onKeyDown={teclar}
          onBlur={() => terminar(true)}
        />
      ) : (
        <button ref={botao} type="button" className="kl-chat-list-open" aria-current={ativo ? 'page' : undefined} onClick={aoEscolher} title={item.title}>
          {item.pinned && <Icon icon="pin" className="kl-chat-list-pin" />}
          <span className="kl-chat-list-title">{item.title}</span>
        </button>
      )}
      {!editando && acoes.length > 0 && (
        <DropdownMenu
          className="kl-chat-list-menu"
          icon="ellipsis"
          aria-label={interpolate(tx.comum.opcoesDe, { nome: item.title })}
          tooltip={tx.comum.opcoes}
          severity="secondary"
          appearance="text"
          size="small"
          noArrow
          align="end"
          items={acoes}
          onSelect={(id) => {
            if (id === 'renomear') aoComecarRenomear?.();
            else if (id === 'fixar') aoFixar?.();
            else if (id === 'excluir') aoExcluir?.();
          }}
        />
      )}
    </li>
  );
}
