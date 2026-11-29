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
  onChange: (columns: C[]) => void;
  /** Reports from where to where the item went, on drop: that's what the server needs to save. */
  onDrop?: (event: ItemDrop<T, C>) => void;
  /**
   * Destination rule: `false` prevents dropping the item there (e.g. a full column). `from` is where the drag
   * started.
   */
  canDrop?: (item: T, to: BoardPosition, de: BoardPosition) => boolean;
  /** Filter: items with `false` stay hidden, but keep their place when dragging the others. */
  visible?: (item: T) => boolean;
  /** Draws the item; put the `handle` (drag button) wherever you like, e.g. in the card header. */
  renderItem: (item: T, handle: ReactNode) => ReactNode;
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
  columnHeader?: (column: C, handle: ReactNode) => ReactNode;
  /** Foot of each column (e.g. "Adicionar cartão"). Disappears on a collapsed column. */
  columnFooter?: (column: C) => ReactNode;
  /** Columns also reorder, by the header handle. */
  draggableColumns?: boolean;
  /** Reports the column that moved, on drop. */
  onColumnDrop?: (event: ColumnDrop<C>) => void;
  /** Content after the last column, on the same row (e.g. "Adicionar coluna"). */
  end?: ReactNode;
  /** Extra class for each column (also applies to the copy that follows the pointer). */
  columnClass?: (column: C) => string | undefined;
  /** Accessible name of the board. */
  label?: string;
  className?: string;
}

interface Drag {
  type: 'item' | 'column';
  id: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  width: number;
}

type Position = { column: number; index: number };

/** Distance from the edge (px) where auto-scroll starts, and the maximum speed per frame. */
const SCROLL_BORDER = 56;
const SCROLL_SPEED = 20;

function locate<T extends { id: string }>(columns: DragColumn<T>[], id: string): Position | null {
  for (let c = 0; c < columns.length; c++) {
    const i = columns[c].items.findIndex((x) => x.id === id);
    if (i >= 0) return { column: c, index: i };
  }
  return null;
}

function move<T extends { id: string }, C extends DragColumn<T>>(columns: C[], de: Position, to: Position): C[] {
  const updated = columns.map((c) => ({ ...c, items: [...c.items] }));
  const [item] = updated[de.column].items.splice(de.index, 1);
  updated[to.column].items.splice(Math.min(to.index, updated[to.column].items.length), 0, item);
  return updated;
}

function moveColumn<C>(columns: C[], de: number, to: number): C[] {
  const updated = [...columns];
  const [c] = updated.splice(de, 1);
  updated.splice(to, 0, c);
  return updated;
}

/**
 * Real position in a list for the `visible` position counted only among visible
 * items: before the Nth visible one, or right after the last.
 */
function realIndex<T>(items: T[], visible: number, isVisible: (item: T) => boolean): number {
  const visibleItems: number[] = [];
  items.forEach((it, i) => isVisible(it) && visibleItems.push(i));
  if (visible < visibleItems.length) return visibleItems[visible];
  return visibleItems.length ? visibleItems[visibleItems.length - 1] + 1 : items.length;
}

/** Scrolling elements, from the innermost up to the document, starting at `el`. */
function scrollables(el: Element | null, idSet: Set<Element>) {
  for (let e = el; e && e !== document.documentElement && e !== document.body; e = e.parentElement) {
    const s = getComputedStyle(e);
    const y = /(auto|scroll)/.test(s.overflowY) && e.scrollHeight > e.clientHeight;
    const x = /(auto|scroll)/.test(s.overflowX) && e.scrollWidth > e.clientWidth;
    if (x || y) idSet.add(e);
  }
}

/** Scrolls `el` if the pointer is near one of its edges. Returns whether it scrolled. */
function scrollInBorder(el: Element, x: number, y: number): boolean {
  const doc = el === document.scrollingElement;
  const r = doc ? { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight } : el.getBoundingClientRect();
  if (x < r.left || x > r.right || y < r.top || y > r.bottom) return false;
  const speed = (dist: number) => Math.ceil(((SCROLL_BORDER - dist) / SCROLL_BORDER) * SCROLL_SPEED);
  let dx = 0;
  let dy = 0;
  if (y - r.top < SCROLL_BORDER) dy = -speed(y - r.top);
  else if (r.bottom - y < SCROLL_BORDER) dy = speed(r.bottom - y);
  if (x - r.left < SCROLL_BORDER) dx = -speed(x - r.left);
  else if (r.right - x < SCROLL_BORDER) dx = speed(r.right - x);
  if (!dx && !dy) return false;
  const before = [el.scrollLeft, el.scrollTop];
  el.scrollLeft += dx;
  el.scrollTop += dy;
  return el.scrollLeft !== before[0] || el.scrollTop !== before[1];
}

/**
 * Columns of items (cards) that reorder by dragging, across columns
 * too. Mouse, touch and keyboard: on the handle, Space picks up/drops, arrows move,
 * Esc puts it back where it was. Near the edge, the screen scrolls on its own.
 */
export function DragBoard<T extends { id: string }, C extends DragColumn<T> = DragColumn<T>>({
  columns,
  onChange,
  onDrop,
  canDrop,
  visible,
  renderItem,
  itemName,
  layout = 'grid',
  columnWidth,
  columnHeader,
  columnFooter,
  draggableColumns: draggableColumns = false,
  onColumnDrop,
  end,
  columnClass,
  label,
  className,
}: DragBoardProps<T, C>) {
  const tq = useMessages().dragBoard;
  const [drag, setDrag] = useState<Drag | null>(null);
  // picked up by keyboard
  const [grabbed, setGrabbed] = useState<{ type: 'item' | 'column'; id: string } | null>(null);
  // the columns while something is being moved; on drop, they go to `onChange`
  const [preview, setPreview] = useState<C[] | null>(null);
  const [locked, setLocked] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const columnsRefs = useRef(new Map<string, HTMLDivElement>());
  const root = useRef<HTMLDivElement>(null);
  const origin = useRef<{ columns: C[]; type: 'item' | 'column'; id: string; pos: BoardPosition | number } | null>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);

  const cols = preview ?? columns;
  const colsRef = useRef(cols);
  colsRef.current = cols;

  const isVisible = (it: T) => !visible || visible(it);
  const columnName = (c: number) => colsRef.current[c]?.title ?? interpolate(tq.columnN, { n: c + 1 });
  const item = (id: string) => colsRef.current.flatMap((c) => c.items).find((x) => x.id === id);
  const positionOf = (cs: C[], p: Position): BoardPosition => ({ column: cs[p.column].id, index: p.index });

  const allowed = (it: T, to: Position) => {
    const o = origin.current;
    if (!canDrop || !o || typeof o.pos === 'number') return true;
    return canDrop(it, positionOf(colsRef.current, to), o.pos);
  };

  const start = (type: 'item' | 'column', id: string) => {
    const cs = colsRef.current;
    const pos = type === 'item' ? positionOf(cs, locate(cs, id)!) : cs.findIndex((c) => c.id === id);
    origin.current = { columns: cs, type, id, pos };
    setPreview(cs);
  };

  const update = (updated: C[]) => {
    colsRef.current = updated;
    setPreview(updated);
  };

  /** Ends the move: saves (`onChange` + `onDrop*`) or puts everything back. */
  const finish = (save: boolean) => {
    const o = origin.current;
    const final = colsRef.current;
    origin.current = null;
    setPreview(null);
    setLocked(null);
    if (!o) return;
    if (!save) {
      colsRef.current = o.columns;
      return;
    }
    if (o.type === 'item') {
      const p = locate(final, o.id);
      const de = o.pos as BoardPosition;
      if (!p) return;
      const to = positionOf(final, p);
      if (to.column === de.column && to.index === de.index) return;
      onChange(final);
      onDrop?.({ item: final[p.column].items[p.index], from: de, to, columns: final });
    } else {
      const de = o.pos as number;
      const to = final.findIndex((c) => c.id === o.id);
      if (to === de || to < 0) return;
      onChange(final);
      onColumnDrop?.({ column: final[to], from: de, to, columns: final });
    }
  };

  const finishRef = useRef(finish);
  finishRef.current = finish;

  // ---- pointer (mouse and touch) ----
  const onPress = (e: PointerEvent<HTMLButtonElement>, type: 'item' | 'column', id: string) => {
    if (e.button !== 0) return;
    const el = e.currentTarget.closest<HTMLElement>(type === 'item' ? '[data-board-item]' : '[data-board-column]');
    if (!el) return;
    e.preventDefault();
    const r = el.getBoundingClientRect();
    start(type, id);
    pointer.current = { x: e.clientX, y: e.clientY };
    setDrag({ type, id, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, width: r.width });
  };

  // column under the pointer (or the nearest; on narrow screens they're stacked)
  const nearestColumn = (x: number, y: number, ignore?: string) => {
    let target = -1;
    let smallest = Infinity;
    colsRef.current.forEach((c, i) => {
      const el = columnsRefs.current.get(c.id);
      if (!el || c.id === ignore) return;
      const r = el.getBoundingClientRect();
      const outside = (v: number, min: number, max: number) => (v < min ? min - v : v > max ? v - max : 0);
      const dist = outside(x, r.left, r.right) + outside(y, r.top, r.bottom);
      if (dist < smallest) {
        smallest = dist;
        target = i;
      }
    });
    return target;
  };

  // listened on the window: changing columns remounts the handle, which would lose the pointer
  const onPointerMove = useRef<(x: number, y: number) => void>(() => {});
  onPointerMove.current = (x, y) => {
    const a = drag;
    if (!a) return;
    const cs = colsRef.current;
    if (a.type === 'column') {
      const de = cs.findIndex((c) => c.id === a.id);
      const near = nearestColumn(x, y, a.id);
      if (de < 0 || near < 0) return;
      const r = columnsRefs.current.get(cs[near].id)!.getBoundingClientRect();
      const others = cs.filter((c) => c.id !== a.id);
      let to = others.indexOf(cs[near]);
      if (x > r.left + r.width / 2) to++;
      if (to !== de) update(moveColumn(cs, de, to));
      return;
    }
    const target = nearestColumn(x, y);
    const col = cs[target];
    const de = locate(cs, a.id);
    if (!col || !de) return;
    const otherItems = col.items.filter((it) => it.id !== a.id);
    let index: number;
    if (col.collapsed) index = otherItems.length;
    else {
      // position: how many visible items (besides the dragged one) have their middle above the pointer
      const el = columnsRefs.current.get(col.id)!;
      const visibleItems = Array.from(el.querySelectorAll<HTMLElement>('[data-board-item]')).filter((n) => n.dataset.boardItem !== a.id);
      const above = visibleItems.filter((n) => {
        const r = n.getBoundingClientRect();
        return r.top + r.height / 2 < y;
      }).length;
      index = realIndex(otherItems, above, isVisible);
    }
    const dest = { column: target, index };
    if (!allowed(item(a.id)!, dest)) {
      setLocked(col.id);
      return;
    }
    setLocked(null);
    if (de.column !== target || de.index !== index) update(move(cs, de, dest));
  };

  const dragging = !!drag;
  useEffect(() => {
    if (!dragging) return;
    const ofMove = (e: globalThis.PointerEvent) => {
      pointer.current = { x: e.clientX, y: e.clientY };
      setDrag((a) => (a ? { ...a, x: e.clientX, y: e.clientY } : a));
      onPointerMove.current(e.clientX, e.clientY);
    };
    const dragEnd = (save: boolean) => {
      const a = origin.current;
      if (save && a?.type === 'item') {
        const p = locate(colsRef.current, a.id);
        if (p) setAnnouncement(interpolate(tq.dropped, { name: itemName(item(a.id)!), column: columnName(p.column), n: p.index + 1 }));
      }
      finishRef.current(save);
      setDrag(null);
      pointer.current = null;
    };
    const drop = () => dragEnd(true);
    const cancel = () => dragEnd(false);
    const key = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      cancel();
    };
    // auto-scroll: near the edge of the board, of a column or of the window
    let board = 0;
    const step = () => {
      const p = pointer.current;
      if (p) {
        const targets = new Set<Element>();
        scrollables(document.elementFromPoint(p.x, p.y), targets);
        scrollables(root.current, targets);
        if (document.scrollingElement) targets.add(document.scrollingElement);
        let scrolled = false;
        for (const el of targets) scrolled = scrollInBorder(el, p.x, p.y) || scrolled;
        if (scrolled) onPointerMove.current(p.x, p.y);
      }
      board = requestAnimationFrame(step);
    };
    board = requestAnimationFrame(step);
    window.addEventListener('pointermove', ofMove);
    window.addEventListener('pointerup', drop);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('keydown', key);
    return () => {
      cancelAnimationFrame(board);
      window.removeEventListener('pointermove', ofMove);
      window.removeEventListener('pointerup', drop);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('keydown', key);
    };
  }, [dragging]);

  // by keyboard, moving remounts the handle: give focus back to it
  useLayoutEffect(() => {
    if (!grabbed) return;
    const selector =
      grabbed.type === 'item'
        ? `[data-board-item="${CSS.escape(grabbed.id)}"] .kl-board-handle`
        : `[data-board-column="${CSS.escape(grabbed.id)}"] .kl-board-handle--column`;
    const handle = root.current?.querySelector<HTMLElement>(selector);
    if (handle && document.activeElement !== handle) handle.focus();
  }, [cols, grabbed]);

  // ---- teclado ----
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, type: 'item' | 'column', id: string) => {
    const cs = colsRef.current;
    const name = type === 'item' ? itemName(item(id)!) : columnName(cs.findIndex((c) => c.id === id));
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (grabbed?.id === id) {
        if (type === 'item') {
          const p = locate(cs, id)!;
          setAnnouncement(interpolate(tq.dropped, { name, column: columnName(p.column), n: p.index + 1 }));
        } else setAnnouncement(interpolate(tq.columnDropped, { name, n: cs.findIndex((c) => c.id === id) + 1 }));
        finish(true);
        setGrabbed(null);
      } else if (!grabbed) {
        start(type, id);
        setGrabbed({ type, id });
        setAnnouncement(
          interpolate(type === 'column' ? tq.columnPickedUp : tq.pickedUp, { name }),
        );
      }
      return;
    }
    if (!grabbed || grabbed.id !== id) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      finish(false);
      setGrabbed(null);
      setAnnouncement(interpolate(tq.canceled, { name }));
      return;
    }
    if (!e.key.startsWith('Arrow')) return;
    e.preventDefault();

    if (type === 'column') {
      const de = cs.findIndex((c) => c.id === id);
      const to = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? de - 1 : de + 1;
      if (to < 0 || to >= cs.length) return;
      update(moveColumn(cs, de, to));
      setAnnouncement(interpolate(tq.columnPosition, { name, n: to + 1, total: cs.length }));
      return;
    }

    const de = locate(cs, id);
    if (!de) return;
    const it = cs[de.column].items[de.index];
    const col = cs[de.column];
    let dest: Position | null = null;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      // swap with the visible neighbor
      const step = e.key === 'ArrowUp' ? -1 : 1;
      for (let j = de.index + step; j >= 0 && j < col.items.length; j += step) {
        if (!isVisible(col.items[j])) continue;
        if (allowed(it, { column: de.column, index: j })) dest = { column: de.column, index: j };
        break;
      }
    } else {
      // the neighboring column (skips collapsed ones and those that don't accept), at the same height
      const step = e.key === 'ArrowLeft' ? -1 : 1;
      const height = col.items.slice(0, de.index).filter(isVisible).length;
      for (let c = de.column + step; c >= 0 && c < cs.length; c += step) {
        if (cs[c].collapsed) continue;
        const p = { column: c, index: realIndex(cs[c].items, height, isVisible) };
        if (allowed(it, p)) {
          dest = p;
          break;
        }
      }
    }
    if (!dest) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') setAnnouncement(interpolate(tq.noTarget, { name }));
      return;
    }
    const updated = move(cs, de, dest);
    update(updated);
    const final = locate(updated, id)!;
    const total = updated[final.column].items.filter(isVisible).length;
    const visiblePos = updated[final.column].items.slice(0, final.index).filter(isVisible).length + 1;
    setAnnouncement(interpolate(tq.position, { name, column: columnName(final.column), n: visiblePos, total }));
  };

  const onHandleLeave = (type: 'item' | 'column', id: string) => {
    // deferred: if the handle was only remounted, focus returns to it before this runs
    window.setTimeout(() => {
      const active = document.activeElement as HTMLElement | null;
      const selector = type === 'item' ? '[data-board-item]' : '[data-board-column]';
      const owner = active?.closest(selector)?.getAttribute(type === 'item' ? 'data-board-item' : 'data-board-column');
      if (grabbed?.id === id && owner !== id) {
        finish(true);
        setGrabbed(null);
      }
    }, 0);
  };

  const handleNode = (it: T) => (
    <button
      type="button"
      className={cx('kl-board-handle', grabbed?.id === it.id && 'is-grabbed')}
      aria-label={interpolate(tq.move, { name: itemName(it) })}
      aria-pressed={grabbed?.id === it.id}
      title={tq.drag}
      onPointerDown={(e) => onPress(e, 'item', it.id)}
      onKeyDown={(e) => onKeyDown(e, 'item', it.id)}
      onBlur={() => onHandleLeave('item', it.id)}
    >
      <Icon icon="grip-vertical" />
    </button>
  );

  const columnHandle = (c: C, i: number) =>
    draggableColumns ? (
      <button
        type="button"
        className={cx('kl-board-handle kl-board-handle--column', grabbed?.id === c.id && 'is-grabbed')}
        aria-label={interpolate(tq.moveColumn, { name: c.title ?? i + 1 })}
        aria-pressed={grabbed?.id === c.id}
        title={tq.dragColumn}
        onPointerDown={(e) => onPress(e, 'column', c.id)}
        onKeyDown={(e) => onKeyDown(e, 'column', c.id)}
        onBlur={() => onHandleLeave('column', c.id)}
      >
        <Icon icon="grip-vertical" />
      </button>
    ) : null;

  // on the copy that follows the pointer: only the handle's drawing
  const fakeHandle = (
    <span className="kl-board-handle">
      <Icon icon="grip-vertical" />
    </span>
  );
  const fakeColumnHandle = (
    <span className="kl-board-handle kl-board-handle--column">
      <Icon icon="grip-vertical" />
    </span>
  );

  const columnContent = (col: C, i: number, ghost: boolean) => {
    const a = ghost ? (draggableColumns ? fakeColumnHandle : null) : columnHandle(col, i);
    const header = columnHeader ? columnHeader(col, a) : a ? <span className="kl-board-column-title">{a}{col.title}</span> : null;
    return (
      <>
        {header && <div className="kl-board-column-head">{header}</div>}
        {!col.collapsed && (
          <div className="kl-board-items">
            {col.items.map((it) =>
              isVisible(it) ? (
                <div
                  key={it.id}
                  data-board-item={ghost ? undefined : it.id}
                  className={cx('kl-board-item', !ghost && drag?.id === it.id && 'is-empty', !ghost && grabbed?.id === it.id && 'is-grabbed')}
                >
                  {renderItem(it, ghost ? fakeHandle : handleNode(it))}
                </div>
              ) : null,
            )}
          </div>
        )}
        {!col.collapsed && columnFooter && <div className="kl-board-column-foot">{columnFooter(col)}</div>}
      </>
    );
  };

  const ghostItem = drag?.type === 'item' ? item(drag.id) : undefined;
  const ghostColumn = drag?.type === 'column' ? cols.find((c) => c.id === drag.id) : undefined;
  const draggedColumn = drag?.type === 'item' ? cols[locate(cols, drag.id)?.column ?? -1]?.id : undefined;
  const style = columnWidth ? ({ '--qd-coluna': columnWidth } as CSSProperties) : undefined;

  return (
    <div
      ref={root}
      className={cx('kl-board', `kl-board--${layout}`, drag && 'is-dragging', drag && `is-dragging-${drag.type}`, className)}
      style={style}
      role={label ? 'region' : undefined}
      aria-label={label}
    >
      {cols.map((col, i) => (
        <div
          key={col.id}
          ref={(el) => {
            if (el) columnsRefs.current.set(col.id, el);
            else columnsRefs.current.delete(col.id);
          }}
          data-board-column={col.id}
          className={cx(
            'kl-board-column',
            columnClass?.(col),
            col.collapsed && 'is-collapsed',
            draggedColumn === col.id && 'is-target',
            locked === col.id && 'is-locked',
            drag?.type === 'column' && drag.id === col.id && 'is-empty',
            grabbed?.type === 'column' && grabbed.id === col.id && 'is-grabbed',
          )}
          aria-label={col.title}
          role={col.title ? 'group' : undefined}
        >
          {columnContent(col, i, false)}
        </div>
      ))}
      {end && <div className="kl-board-end">{end}</div>}
      <div className="kl-sr" aria-live="assertive">
        {announcement}
      </div>
      {drag &&
        (ghostItem || ghostColumn) &&
        portal(
          <div
            className={cx('kl-board-ghost', ghostColumn && 'kl-board-ghost--column')}
            style={{ left: drag.x - drag.dx, top: drag.y - drag.dy, width: drag.width } as CSSProperties}
            aria-hidden="true"
            inert
          >
            {ghostItem ? (
              renderItem(ghostItem, fakeHandle)
            ) : (
              <div className={cx('kl-board-column', 'kl-board-column--ghost', columnClass?.(ghostColumn!))}>
                {columnContent(ghostColumn!, cols.indexOf(ghostColumn!), true)}
              </div>
            )}
          </div>,
        )}
    </div>
  );
}
