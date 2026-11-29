import { Icon } from '../../utils/Icon';
import { useContext, useRef, useState, type DragEvent, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import {
  filterItems,
  moveToTarget,
  moveToSource,
  normalizePicklistValue,
  reorderList,
  type PicklistValue,
} from '../../utils/picklist';
import { Button } from '../Button/Button';
import { Field, RevealFieldsCtx, useFieldIds, type FieldBaseProps } from '../Field/Field';
import './Picklist.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export interface PicklistProps<T> extends Omit<FieldBaseProps, 'variant'> {
  value?: PicklistValue<T>;
  onChange?: (value: PicklistValue<T>) => void;
  sourceLabel?: string;
  targetLabel?: string;
  /** Item text (row, filter and announcements). Required for objects. */
  toLabel?: (item: T) => string;
  /** Custom row; default = `toLabel(item)`. */
  renderItem?: (item: T) => ReactNode;
  /** Search field at the top of each list. */
  filter?: boolean;
  /** Drag and drop as an ADDITIONAL path (the keyboard always works). */
  dragdrop?: boolean;
  /** Reorder within the list (Alt + arrows, or by dragging). */
  reorder?: boolean;
  listHeight?: string;
  disabled?: boolean;
  id?: string;
}

type Side = 'source' | 'target';

/**
 * Transfer between two lists (available × selected). Keyboard:
 * arrows move focus, Space marks, Enter transfers, Alt+arrows reorder;
 * double click also transfers.
 */
export function Picklist<T>({
  label,
  tooltip,
  error,
  warning,
  required,
  className,
  id: externalId,
  value: rawValue,
  onChange,
  sourceLabel: sourceLabelProp,
  targetLabel: targetLabelProp,
  toLabel: targetLabelOf = (i) => (typeof i === 'string' ? i : String(i)),
  renderItem,
  filter: filter = false,
  dragdrop = true,
  reorder: reorder = true,
  listHeight: listHeight = '15rem',
  disabled = false,
}: PicklistProps<T>) {
  const t = useMessages();
  const sourceLabel = sourceLabelProp ?? t.picklist.available;
  const targetLabel = targetLabelProp ?? t.picklist.selected;
  const { id, msgId } = useFieldIds(externalId);
  const value = normalizePicklistValue(rawValue);
  const [sel, setSelect] = useState<{ source: Set<T>; target: Set<T> }>({ source: new Set(), target: new Set() });
  const [term, setTerm] = useState({ source: '', target: '' });
  const [focus, setFocus] = useState({ source: 0, target: 0 });
  const [announcement, setAnnouncement] = useState('');
  const [touched, setTouched] = useState(false);
  const attempts = useContext(RevealFieldsCtx);
  const dragged = useRef<{ side: Side; item: T } | null>(null);

  const visible = {
    source: filterItems(value.source, term.source, targetLabelOf),
    target: filterItems(value.target, term.target, targetLabelOf),
  };

  const change = (v: PicklistValue<T>, msg: string) => {
    setTouched(true);
    setAnnouncement(msg);
    onChange?.(v);
  };

  const transfer = (de: Side, items: readonly T[]) => {
    if (!items.length || disabled) return;
    const v = de === 'source' ? moveToTarget(value, items) : moveToSource(value, items);
    setSelect({ source: new Set(), target: new Set() });
    const dest = de === 'source' ? targetLabel : sourceLabel;
    change(v, items.length === 1 ? interpolate(t.picklist.moved, { name: targetLabelOf(items[0]), target: dest }) : interpolate(t.picklist.movedMany, { n: items.length, target: dest }));
  };

  const mark = (side: Side, item: T, additive: boolean) => {
    setSelect((s) => {
      const current = new Set(additive ? s[side] : []);
      if (additive && current.has(item)) current.delete(item);
      else current.add(item);
      return { ...s, [side]: current };
    });
  };

  const reorderItem = (side: Side, item: T, step: number) => {
    const list = value[side];
    const i = list.indexOf(item);
    const j = i + step;
    if (i < 0 || j < 0 || j >= list.length) return;
    change({ ...value, [side]: reorderList(list, i, j) }, interpolate(t.picklist.position, { name: targetLabelOf(item), n: j + 1 }));
  };

  const onKeyDown = (side: Side) => (e: KeyboardEvent<HTMLUListElement>) => {
    const list = visible[side];
    const i = Math.min(focus[side], list.length - 1);
    const item = list[i];
    const focusItem = (n: number) => setFocus((f) => ({ ...f, [side]: Math.max(0, Math.min(list.length - 1, n)) }));
    if (e.altKey && reorder && item && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      if (term[side]) return; // reordering with an active filter would scramble the real position
      const step = e.key === 'ArrowUp' ? -1 : 1;
      reorderItem(side, item, step);
      focusItem(i + step);
      return;
    }
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        focusItem(i + 1);
        break;
      case 'ArrowUp':
        e.preventDefault();
        focusItem(i - 1);
        break;
      case 'Home':
        e.preventDefault();
        focusItem(0);
        break;
      case 'End':
        e.preventDefault();
        focusItem(list.length - 1);
        break;
      case ' ':
        e.preventDefault();
        if (item) mark(side, item, true);
        break;
      case 'Enter': {
        e.preventDefault();
        const checked = list.filter((x) => sel[side].has(x));
        transfer(side, checked.length ? checked : item ? [item] : []);
        break;
      }
    }
  };

  const drop = (side: Side, beforeIndex?: T) => (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const a = dragged.current;
    dragged.current = null;
    if (!a || disabled) return;
    if (a.side !== side) {
      transfer(a.side, [a.item]);
      return;
    }
    if (!reorder || beforeIndex === undefined || beforeIndex === a.item) return;
    const list = value[side];
    change({ ...value, [side]: reorderList(list, list.indexOf(a.item), list.indexOf(beforeIndex)) }, interpolate(t.picklist.reordered, { name: targetLabelOf(a.item) }));
  };

  const finalError = error || (required && !value.target.length && (touched || attempts > 0) ? t.common.requiredField : undefined);

  const column = (side: Side, title: string) => {
    const list = visible[side];
    const listId = `${id}-${side}`;
    const active = Math.min(focus[side], list.length - 1);
    return (
      <div className="kl-picklist-col">
        <div className="kl-picklist-head">
          <span id={`${listId}-t`}>{title}</span>
          <span className="kl-counter">{value[side].length}</span>
        </div>
        {filter && (
          <div className="kl-picklist-filter">
            <Icon icon="search" />
            <input
              className="kl-input kl-input--bare"
              placeholder={t.common.search}
              aria-label={interpolate(t.picklist.searchIn, { name: title })}
              disabled={disabled}
              value={term[side]}
              onChange={(e) => {
                setTerm((t) => ({ ...t, [side]: e.target.value }));
                setFocus((f) => ({ ...f, [side]: 0 }));
              }}
            />
          </div>
        )}
        <ul
          id={listId}
          role="listbox"
          aria-multiselectable="true"
          aria-labelledby={`${listId}-t`}
          aria-activedescendant={list.length ? `${listId}-${active}` : undefined}
          aria-disabled={disabled || undefined}
          tabIndex={disabled ? -1 : 0}
          className="kl-picklist-list"
          style={{ height: listHeight }}
          onKeyDown={onKeyDown(side)}
          onDragOver={(e) => dragdrop && e.preventDefault()}
          onDrop={drop(side)}
        >
          {list.map((item, i) => (
            <li
              key={i}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={sel[side].has(item)}
              data-active={i === active || undefined}
              className="kl-picklist-item"
              draggable={dragdrop && !disabled}
              onDragStart={() => (dragged.current = { side, item })}
              onDragOver={(e) => dragdrop && e.preventDefault()}
              onDrop={drop(side, item)}
              onClick={(e) => {
                if (disabled) return;
                setFocus((f) => ({ ...f, [side]: i }));
                mark(side, item, e.ctrlKey || e.metaKey);
              }}
              onDoubleClick={() => transfer(side, [item])}
            >
              {dragdrop && !disabled && <Icon icon="menu" className="kl-picklist-handle" />}
              <span className="kl-picklist-label">{renderItem ? renderItem(item) : targetLabelOf(item)}</span>
            </li>
          ))}
          {!list.length && <li className="kl-picklist-empty">{term[side] ? t.picklist.nothingFound : t.picklist.noItems}</li>}
        </ul>
      </div>
    );
  };

  const sourceChecked = visible.source.filter((x) => sel.source.has(x));
  const targetChecked = visible.target.filter((x) => sel.target.has(x));

  return (
    <Field label={label} tooltip={tooltip} error={finalError} warning={warning} required={required} className={className} msgId={msgId}>
      <div className={cx('kl-picklist', disabled && 'is-disabled', finalError && 'is-invalid')} aria-describedby={finalError || warning || tooltip ? msgId : undefined}>
        {column('source', sourceLabel)}
        <div className="kl-picklist-actions">
          <Button icon="chevron-right" severity="secondary" appearance="outline" tooltip={t.picklist.moveSelected} aria-label={t.picklist.moveSelected} disabled={disabled || !sourceChecked.length} onClick={() => transfer('source', sourceChecked)} />
          <Button icon="chevrons-right" severity="secondary" appearance="outline" tooltip={t.picklist.moveAll} aria-label={t.picklist.moveAll} disabled={disabled || !visible.source.length} onClick={() => transfer('source', visible.source)} />
          <Button icon="chevron-left" severity="secondary" appearance="outline" tooltip={t.picklist.returnSelected} aria-label={t.picklist.returnSelected} disabled={disabled || !targetChecked.length} onClick={() => transfer('target', targetChecked)} />
          <Button icon="chevrons-left" severity="secondary" appearance="outline" tooltip={t.picklist.returnAll} aria-label={t.picklist.returnAll} disabled={disabled || !visible.target.length} onClick={() => transfer('target', visible.target)} />
        </div>
        {column('target', targetLabel)}
        <span className="kl-sr" aria-live="polite">
          {announcement}
        </span>
      </div>
    </Field>
  );
}
