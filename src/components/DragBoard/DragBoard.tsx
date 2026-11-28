import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { portal } from '../../utils/portal';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import './DragBoard.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export interface DragColumn<T> {
  id: string;
  /** Column name (announced when moving with the keyboard). */
  title?: string;
  items: T[];
  /** Collapsed: the items disappear and dropping on it puts the item at the end. */
  collapsed?: boolean;
}

/** Place of an item: column id and position in it (counting without the item itself). */
export interface BoardPosition {
  column: string;
  index: number;
}

/** What `onDrop` receives when an item changes place. */
export interface ItemDrop<T, C = DragColumn<T>> {
  item: T;
  from: BoardPosition;
  to: BoardPosition;
  /** The columns with the item already in its new place (the same as in `onChange`). */
  columns: C[];
}

/** What `onColumnDrop` receives when a column changes place. */
export interface ColumnDrop<C> {
  column: C;
  from: number;
  to: number;
  columns: C[];
}

export interface DragBoardProps<T extends { id: string }, C extends DragColumn<T> = DragColumn<T>> {
  /** Columns with the items; they can have extra fields (color, limit…), which come back in `onChange`. */
  columns: (DragColumn<T> & C)[];
  /** Receives the columns in the new order, once, on drop (while dragging the board shows a preview). */
  onChange: (colunas: C[]) => void;
  /** Reports from where to where the item went, on drop: that's what the server needs to save. */
  onDrop?: (evento: ItemDrop<T, C>) => void;
  /**
   * Destination rule: `false` prevents dropping the item there (e.g. a full column). `from` is where the drag
   * started.
   */
  canDrop?: (item: T, para: BoardPosition, de: BoardPosition) => boolean;
  /** Filter: items with `false` stay hidden, but keep their place when dragging the others. */
  visible?: (item: T) => boolean;
  /** Draws the item; put the `handle` (drag button) wherever you like, e.g. in the card header. */
  renderItem: (item: T, alca: ReactNode) => ReactNode;
  /** Name of each item for screen readers (e.g. the card's title). */
  itemName: (item: T) => string;
  /**
   * `grid` (default) = the columns split the width and wrap · `band` = fixed-width columns side by side, with
   * horizontal scrolling (kanban).
   */
  layout?: 'grid' | 'band';
  /** In `band`, each column's width; in `grid`, the minimum width (default: 18rem and 16rem). */
  columnWidth?: string;
  /** Top of each column. `handle` is the column's drag button (with `draggableColumns`). */
  columnHeader?: (coluna: C, alca: ReactNode) => ReactNode;
  /** Foot of each column (e.g. "Adicionar cartão"). Disappears on a collapsed column. */
  columnFooter?: (coluna: C) => ReactNode;
  /** Columns also reorder, by the header handle. */
  draggableColumns?: boolean;
  /** Reports the column that moved, on drop. */
  onColumnDrop?: (evento: ColumnDrop<C>) => void;
  /** Content after the last column, on the same row (e.g. "Adicionar coluna"). */
  end?: ReactNode;
  /** Extra class for each column (also applies to the copy that follows the pointer). */
  columnClass?: (coluna: C) => string | undefined;
  /** Accessible name of the board. */
  label?: string;
  className?: string;
}

interface Arraste {
  type: 'item' | 'column';
  id: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  width: number;
}

type Posicao = { column: number; index: number };

/** Distance from the edge (px) where auto-scroll starts, and the maximum speed per frame. */
const BORDA_ROLAGEM = 56;
const VELOCIDADE_ROLAGEM = 20;

function localizar<T extends { id: string }>(colunas: DragColumn<T>[], id: string): Posicao | null {
  for (let c = 0; c < colunas.length; c++) {
    const i = colunas[c].items.findIndex((x) => x.id === id);
    if (i >= 0) return { column: c, index: i };
  }
  return null;
}

function mover<T extends { id: string }, C extends DragColumn<T>>(colunas: C[], de: Posicao, para: Posicao): C[] {
  const novas = colunas.map((c) => ({ ...c, items: [...c.items] }));
  const [item] = novas[de.column].items.splice(de.index, 1);
  novas[para.column].items.splice(Math.min(para.index, novas[para.column].items.length), 0, item);
  return novas;
}

function moverColuna<C>(colunas: C[], de: number, para: number): C[] {
  const novas = [...colunas];
  const [c] = novas.splice(de, 1);
  novas.splice(para, 0, c);
  return novas;
}

/**
 * Real position in a list for the `visible` position counted only among visible
 * items: before the Nth visible one, or right after the last.
 */
function indiceReal<T>(itens: T[], visivel: number, eVisivel: (item: T) => boolean): number {
  const visiveis: number[] = [];
  itens.forEach((it, i) => eVisivel(it) && visiveis.push(i));
  if (visivel < visiveis.length) return visiveis[visivel];
  return visiveis.length ? visiveis[visiveis.length - 1] + 1 : itens.length;
}

/** Scrolling elements, from the innermost up to the document, starting at `el`. */
function rolaveis(el: Element | null, conjunto: Set<Element>) {
  for (let e = el; e && e !== document.documentElement && e !== document.body; e = e.parentElement) {
    const s = getComputedStyle(e);
    const y = /(auto|scroll)/.test(s.overflowY) && e.scrollHeight > e.clientHeight;
    const x = /(auto|scroll)/.test(s.overflowX) && e.scrollWidth > e.clientWidth;
    if (x || y) conjunto.add(e);
  }
}

/** Scrolls `el` if the pointer is near one of its edges. Returns whether it scrolled. */
function rolarNaBorda(el: Element, x: number, y: number): boolean {
  const doc = el === document.scrollingElement;
  const r = doc ? { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight } : el.getBoundingClientRect();
  if (x < r.left || x > r.right || y < r.top || y > r.bottom) return false;
  const vel = (dist: number) => Math.ceil(((BORDA_ROLAGEM - dist) / BORDA_ROLAGEM) * VELOCIDADE_ROLAGEM);
  let dx = 0;
  let dy = 0;
  if (y - r.top < BORDA_ROLAGEM) dy = -vel(y - r.top);
  else if (r.bottom - y < BORDA_ROLAGEM) dy = vel(r.bottom - y);
  if (x - r.left < BORDA_ROLAGEM) dx = -vel(x - r.left);
  else if (r.right - x < BORDA_ROLAGEM) dx = vel(r.right - x);
  if (!dx && !dy) return false;
  const antes = [el.scrollLeft, el.scrollTop];
  el.scrollLeft += dx;
  el.scrollTop += dy;
  return el.scrollLeft !== antes[0] || el.scrollTop !== antes[1];
}

/**
 * Columns of items (cards) that reorder by dragging, across columns
 * too. Mouse, touch and keyboard: on the handle, Space picks up/drops, arrows move,
 * Esc puts it back where it was. Near the edge, the screen scrolls on its own.
 */
export function DragBoard<T extends { id: string }, C extends DragColumn<T> = DragColumn<T>>({
  columns: colunas,
  onChange: aoMudar,
  onDrop: aoSoltar,
  canDrop: podeSoltar,
  visible: visivel,
  renderItem,
  itemName: nomeItem,
  layout = 'grid',
  columnWidth: larguraColuna,
  columnHeader: cabecalhoColuna,
  columnFooter: rodapeColuna,
  draggableColumns: colunasArrastaveis = false,
  onColumnDrop: aoSoltarColuna,
  end: fim,
  columnClass: classeColuna,
  label: rotulo,
  className,
}: DragBoardProps<T, C>) {
  const tq = useMessages().quadro;
  const [arraste, setArraste] = useState<Arraste | null>(null);
  // picked up by keyboard
  const [pego, setPego] = useState<{ type: 'item' | 'column'; id: string } | null>(null);
  // the columns while something is being moved; on drop, they go to `onChange`
  const [previa, setPrevia] = useState<C[] | null>(null);
  const [bloqueada, setBloqueada] = useState<string | null>(null);
  const [anuncio, setAnuncio] = useState('');
  const refsColunas = useRef(new Map<string, HTMLDivElement>());
  const raiz = useRef<HTMLDivElement>(null);
  const origem = useRef<{ columns: C[]; type: 'item' | 'column'; id: string; pos: BoardPosition | number } | null>(null);
  const ponteiro = useRef<{ x: number; y: number } | null>(null);

  const cols = previa ?? colunas;
  const colsRef = useRef(cols);
  colsRef.current = cols;

  const eVisivel = (it: T) => !visivel || visivel(it);
  const nomeColuna = (c: number) => colsRef.current[c]?.title ?? interpolate(tq.colunaN, { n: c + 1 });
  const item = (id: string) => colsRef.current.flatMap((c) => c.items).find((x) => x.id === id);
  const posicaoDe = (cs: C[], p: Posicao): BoardPosition => ({ column: cs[p.column].id, index: p.index });

  const permitido = (it: T, para: Posicao) => {
    const o = origem.current;
    if (!podeSoltar || !o || typeof o.pos === 'number') return true;
    return podeSoltar(it, posicaoDe(colsRef.current, para), o.pos);
  };

  const comecar = (tipo: 'item' | 'column', id: string) => {
    const cs = colsRef.current;
    const pos = tipo === 'item' ? posicaoDe(cs, localizar(cs, id)!) : cs.findIndex((c) => c.id === id);
    origem.current = { columns: cs, type: tipo, id, pos };
    setPrevia(cs);
  };

  const atualizar = (novas: C[]) => {
    colsRef.current = novas;
    setPrevia(novas);
  };

  /** Ends the move: saves (`onChange` + `onDrop*`) or puts everything back. */
  const terminar = (gravar: boolean) => {
    const o = origem.current;
    const final = colsRef.current;
    origem.current = null;
    setPrevia(null);
    setBloqueada(null);
    if (!o) return;
    if (!gravar) {
      colsRef.current = o.columns;
      return;
    }
    if (o.type === 'item') {
      const p = localizar(final, o.id);
      const de = o.pos as BoardPosition;
      if (!p) return;
      const para = posicaoDe(final, p);
      if (para.column === de.column && para.index === de.index) return;
      aoMudar(final);
      aoSoltar?.({ item: final[p.column].items[p.index], from: de, to: para, columns: final });
    } else {
      const de = o.pos as number;
      const para = final.findIndex((c) => c.id === o.id);
      if (para === de || para < 0) return;
      aoMudar(final);
      aoSoltarColuna?.({ column: final[para], from: de, to: para, columns: final });
    }
  };

  const terminarRef = useRef(terminar);
  terminarRef.current = terminar;

  // ---- pointer (mouse and touch) ----
  const aoPressionar = (e: PointerEvent<HTMLButtonElement>, tipo: 'item' | 'column', id: string) => {
    if (e.button !== 0) return;
    const el = e.currentTarget.closest<HTMLElement>(tipo === 'item' ? '[data-board-item]' : '[data-board-column]');
    if (!el) return;
    e.preventDefault();
    const r = el.getBoundingClientRect();
    comecar(tipo, id);
    ponteiro.current = { x: e.clientX, y: e.clientY };
    setArraste({ type: tipo, id, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, width: r.width });
  };

  // column under the pointer (or the nearest; on narrow screens they're stacked)
  const colunaMaisProxima = (x: number, y: number, ignorar?: string) => {
    let alvo = -1;
    let menor = Infinity;
    colsRef.current.forEach((c, i) => {
      const el = refsColunas.current.get(c.id);
      if (!el || c.id === ignorar) return;
      const r = el.getBoundingClientRect();
      const fora = (v: number, min: number, max: number) => (v < min ? min - v : v > max ? v - max : 0);
      const dist = fora(x, r.left, r.right) + fora(y, r.top, r.bottom);
      if (dist < menor) {
        menor = dist;
        alvo = i;
      }
    });
    return alvo;
  };

  // listened on the window: changing columns remounts the handle, which would lose the pointer
  const aoMoverPonteiro = useRef<(x: number, y: number) => void>(() => {});
  aoMoverPonteiro.current = (x, y) => {
    const a = arraste;
    if (!a) return;
    const cs = colsRef.current;
    if (a.type === 'column') {
      const de = cs.findIndex((c) => c.id === a.id);
      const perto = colunaMaisProxima(x, y, a.id);
      if (de < 0 || perto < 0) return;
      const r = refsColunas.current.get(cs[perto].id)!.getBoundingClientRect();
      const outras = cs.filter((c) => c.id !== a.id);
      let para = outras.indexOf(cs[perto]);
      if (x > r.left + r.width / 2) para++;
      if (para !== de) atualizar(moverColuna(cs, de, para));
      return;
    }
    const alvo = colunaMaisProxima(x, y);
    const col = cs[alvo];
    const de = localizar(cs, a.id);
    if (!col || !de) return;
    const outrosItens = col.items.filter((it) => it.id !== a.id);
    let indice: number;
    if (col.collapsed) indice = outrosItens.length;
    else {
      // position: how many visible items (besides the dragged one) have their middle above the pointer
      const el = refsColunas.current.get(col.id)!;
      const visiveis = Array.from(el.querySelectorAll<HTMLElement>('[data-board-item]')).filter((n) => n.dataset.boardItem !== a.id);
      const acima = visiveis.filter((n) => {
        const r = n.getBoundingClientRect();
        return r.top + r.height / 2 < y;
      }).length;
      indice = indiceReal(outrosItens, acima, eVisivel);
    }
    const para = { column: alvo, index: indice };
    if (!permitido(item(a.id)!, para)) {
      setBloqueada(col.id);
      return;
    }
    setBloqueada(null);
    if (de.column !== alvo || de.index !== indice) atualizar(mover(cs, de, para));
  };

  const arrastando = !!arraste;
  useEffect(() => {
    if (!arrastando) return;
    const mover_ = (e: globalThis.PointerEvent) => {
      ponteiro.current = { x: e.clientX, y: e.clientY };
      setArraste((a) => (a ? { ...a, x: e.clientX, y: e.clientY } : a));
      aoMoverPonteiro.current(e.clientX, e.clientY);
    };
    const fimArraste = (gravar: boolean) => {
      const a = origem.current;
      if (gravar && a?.type === 'item') {
        const p = localizar(colsRef.current, a.id);
        if (p) setAnuncio(interpolate(tq.solto, { nome: nomeItem(item(a.id)!), coluna: nomeColuna(p.column), n: p.index + 1 }));
      }
      terminarRef.current(gravar);
      setArraste(null);
      ponteiro.current = null;
    };
    const soltar = () => fimArraste(true);
    const cancelar = () => fimArraste(false);
    const tecla = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      cancelar();
    };
    // auto-scroll: near the edge of the board, of a column or of the window
    let quadro = 0;
    const passo = () => {
      const p = ponteiro.current;
      if (p) {
        const alvos = new Set<Element>();
        rolaveis(document.elementFromPoint(p.x, p.y), alvos);
        rolaveis(raiz.current, alvos);
        if (document.scrollingElement) alvos.add(document.scrollingElement);
        let rolou = false;
        for (const el of alvos) rolou = rolarNaBorda(el, p.x, p.y) || rolou;
        if (rolou) aoMoverPonteiro.current(p.x, p.y);
      }
      quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    window.addEventListener('pointermove', mover_);
    window.addEventListener('pointerup', soltar);
    window.addEventListener('pointercancel', cancelar);
    window.addEventListener('keydown', tecla);
    return () => {
      cancelAnimationFrame(quadro);
      window.removeEventListener('pointermove', mover_);
      window.removeEventListener('pointerup', soltar);
      window.removeEventListener('pointercancel', cancelar);
      window.removeEventListener('keydown', tecla);
    };
  }, [arrastando]);

  // by keyboard, moving remounts the handle: give focus back to it
  useLayoutEffect(() => {
    if (!pego) return;
    const seletor =
      pego.type === 'item'
        ? `[data-board-item="${CSS.escape(pego.id)}"] .kl-board-handle`
        : `[data-board-column="${CSS.escape(pego.id)}"] .kl-board-handle--column`;
    const alca = raiz.current?.querySelector<HTMLElement>(seletor);
    if (alca && document.activeElement !== alca) alca.focus();
  }, [cols, pego]);

  // ---- teclado ----
  const aoTeclar = (e: KeyboardEvent<HTMLButtonElement>, tipo: 'item' | 'column', id: string) => {
    const cs = colsRef.current;
    const nome = tipo === 'item' ? nomeItem(item(id)!) : nomeColuna(cs.findIndex((c) => c.id === id));
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (pego?.id === id) {
        if (tipo === 'item') {
          const p = localizar(cs, id)!;
          setAnuncio(interpolate(tq.solto, { nome, coluna: nomeColuna(p.column), n: p.index + 1 }));
        } else setAnuncio(interpolate(tq.colunaSolta, { nome, n: cs.findIndex((c) => c.id === id) + 1 }));
        terminar(true);
        setPego(null);
      } else if (!pego) {
        comecar(tipo, id);
        setPego({ type: tipo, id });
        setAnuncio(
          interpolate(tipo === 'column' ? tq.colunaPega : tq.pego, { nome }),
        );
      }
      return;
    }
    if (!pego || pego.id !== id) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      terminar(false);
      setPego(null);
      setAnuncio(interpolate(tq.cancelado, { nome }));
      return;
    }
    if (!e.key.startsWith('Arrow')) return;
    e.preventDefault();

    if (tipo === 'column') {
      const de = cs.findIndex((c) => c.id === id);
      const para = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? de - 1 : de + 1;
      if (para < 0 || para >= cs.length) return;
      atualizar(moverColuna(cs, de, para));
      setAnuncio(interpolate(tq.colunaPosicao, { nome, n: para + 1, total: cs.length }));
      return;
    }

    const de = localizar(cs, id);
    if (!de) return;
    const it = cs[de.column].items[de.index];
    const col = cs[de.column];
    let para: Posicao | null = null;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      // swap with the visible neighbor
      const passo = e.key === 'ArrowUp' ? -1 : 1;
      for (let j = de.index + passo; j >= 0 && j < col.items.length; j += passo) {
        if (!eVisivel(col.items[j])) continue;
        if (permitido(it, { column: de.column, index: j })) para = { column: de.column, index: j };
        break;
      }
    } else {
      // the neighboring column (skips collapsed ones and those that don't accept), at the same height
      const passo = e.key === 'ArrowLeft' ? -1 : 1;
      const altura = col.items.slice(0, de.index).filter(eVisivel).length;
      for (let c = de.column + passo; c >= 0 && c < cs.length; c += passo) {
        if (cs[c].collapsed) continue;
        const p = { column: c, index: indiceReal(cs[c].items, altura, eVisivel) };
        if (permitido(it, p)) {
          para = p;
          break;
        }
      }
    }
    if (!para) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') setAnuncio(interpolate(tq.semDestino, { nome }));
      return;
    }
    const novas = mover(cs, de, para);
    atualizar(novas);
    const final = localizar(novas, id)!;
    const total = novas[final.column].items.filter(eVisivel).length;
    const posVisivel = novas[final.column].items.slice(0, final.index).filter(eVisivel).length + 1;
    setAnuncio(interpolate(tq.posicao, { nome, coluna: nomeColuna(final.column), n: posVisivel, total }));
  };

  const aoSairDaAlca = (tipo: 'item' | 'column', id: string) => {
    // deferred: if the handle was only remounted, focus returns to it before this runs
    window.setTimeout(() => {
      const ativo = document.activeElement as HTMLElement | null;
      const seletor = tipo === 'item' ? '[data-board-item]' : '[data-board-column]';
      const dono = ativo?.closest(seletor)?.getAttribute(tipo === 'item' ? 'data-board-item' : 'data-board-column');
      if (pego?.id === id && dono !== id) {
        terminar(true);
        setPego(null);
      }
    }, 0);
  };

  const alca = (it: T) => (
    <button
      type="button"
      className={cx('kl-board-handle', pego?.id === it.id && 'is-pego')}
      aria-label={interpolate(tq.mover, { nome: nomeItem(it) })}
      aria-pressed={pego?.id === it.id}
      title={tq.arrastar}
      onPointerDown={(e) => aoPressionar(e, 'item', it.id)}
      onKeyDown={(e) => aoTeclar(e, 'item', it.id)}
      onBlur={() => aoSairDaAlca('item', it.id)}
    >
      <Icon icon="grip-vertical" />
    </button>
  );

  const alcaColuna = (c: C, i: number) =>
    colunasArrastaveis ? (
      <button
        type="button"
        className={cx('kl-board-handle kl-board-handle--column', pego?.id === c.id && 'is-pego')}
        aria-label={interpolate(tq.moverColuna, { nome: c.title ?? i + 1 })}
        aria-pressed={pego?.id === c.id}
        title={tq.arrastarColuna}
        onPointerDown={(e) => aoPressionar(e, 'column', c.id)}
        onKeyDown={(e) => aoTeclar(e, 'column', c.id)}
        onBlur={() => aoSairDaAlca('column', c.id)}
      >
        <Icon icon="grip-vertical" />
      </button>
    ) : null;

  // on the copy that follows the pointer: only the handle's drawing
  const alcaFalsa = (
    <span className="kl-board-handle">
      <Icon icon="grip-vertical" />
    </span>
  );
  const alcaColunaFalsa = (
    <span className="kl-board-handle kl-board-handle--column">
      <Icon icon="grip-vertical" />
    </span>
  );

  const conteudoColuna = (col: C, i: number, fantasma: boolean) => {
    const a = fantasma ? (colunasArrastaveis ? alcaColunaFalsa : null) : alcaColuna(col, i);
    const cab = cabecalhoColuna ? cabecalhoColuna(col, a) : a ? <span className="kl-board-column-title">{a}{col.title}</span> : null;
    return (
      <>
        {cab && <div className="kl-board-column-head">{cab}</div>}
        {!col.collapsed && (
          <div className="kl-board-items">
            {col.items.map((it) =>
              eVisivel(it) ? (
                <div
                  key={it.id}
                  data-board-item={fantasma ? undefined : it.id}
                  className={cx('kl-board-item', !fantasma && arraste?.id === it.id && 'is-vazio', !fantasma && pego?.id === it.id && 'is-pego')}
                >
                  {renderItem(it, fantasma ? alcaFalsa : alca(it))}
                </div>
              ) : null,
            )}
          </div>
        )}
        {!col.collapsed && rodapeColuna && <div className="kl-board-column-foot">{rodapeColuna(col)}</div>}
      </>
    );
  };

  const fantasmaItem = arraste?.type === 'item' ? item(arraste.id) : undefined;
  const fantasmaColuna = arraste?.type === 'column' ? cols.find((c) => c.id === arraste.id) : undefined;
  const colunaDoArrastado = arraste?.type === 'item' ? cols[localizar(cols, arraste.id)?.column ?? -1]?.id : undefined;
  const estilo = larguraColuna ? ({ '--qd-coluna': larguraColuna } as CSSProperties) : undefined;

  return (
    <div
      ref={raiz}
      className={cx('kl-board', `kl-board--${layout}`, arraste && 'is-arrastando', arraste && `is-arrastando-${arraste.type}`, className)}
      style={estilo}
      role={rotulo ? 'region' : undefined}
      aria-label={rotulo}
    >
      {cols.map((col, i) => (
        <div
          key={col.id}
          ref={(el) => {
            if (el) refsColunas.current.set(col.id, el);
            else refsColunas.current.delete(col.id);
          }}
          data-board-column={col.id}
          className={cx(
            'kl-board-column',
            classeColuna?.(col),
            col.collapsed && 'is-recolhida',
            colunaDoArrastado === col.id && 'is-alvo',
            bloqueada === col.id && 'is-bloqueada',
            arraste?.type === 'column' && arraste.id === col.id && 'is-vazio',
            pego?.type === 'column' && pego.id === col.id && 'is-pego',
          )}
          aria-label={col.title}
          role={col.title ? 'group' : undefined}
        >
          {conteudoColuna(col, i, false)}
        </div>
      ))}
      {fim && <div className="kl-board-end">{fim}</div>}
      <div className="kl-sr" aria-live="assertive">
        {anuncio}
      </div>
      {arraste &&
        (fantasmaItem || fantasmaColuna) &&
        portal(
          <div
            className={cx('kl-board-ghost', fantasmaColuna && 'kl-board-ghost--column')}
            style={{ left: arraste.x - arraste.dx, top: arraste.y - arraste.dy, width: arraste.width } as CSSProperties}
            aria-hidden="true"
            inert
          >
            {fantasmaItem ? (
              renderItem(fantasmaItem, alcaFalsa)
            ) : (
              <div className={cx('kl-board-column', 'kl-board-column--ghost', classeColuna?.(fantasmaColuna!))}>
                {conteudoColuna(fantasmaColuna!, cols.indexOf(fantasmaColuna!), true)}
              </div>
            )}
          </div>,
        )}
    </div>
  );
}
