import { normalize } from './text';

/** Picklist value: the available (`source`) × chosen (`target`) pair. */
export interface PicklistValue<T> {
  source: T[];
  target: T[];
}

export const EMPTY_PICKLIST: PicklistValue<never> = { source: [], target: [] };

export function normalizePicklistValue<T>(v: PicklistValue<T> | null | undefined): PicklistValue<T> {
  return { source: [...(v?.source ?? [])], target: [...(v?.target ?? [])] };
}

/** Moves `items` to the end of the target, in SOURCE order. */
function move<T>(de: readonly T[], to: readonly T[], items: readonly T[]) {
  const s = new Set(items);
  return { from: de.filter((i) => !s.has(i)), to: [...to, ...de.filter((i) => s.has(i))] };
}

export function moveToTarget<T>(v: PicklistValue<T>, items: readonly T[]): PicklistValue<T> {
  const r = move(v.source, v.target, items);
  return { source: r.from, target: r.to };
}

export function moveToSource<T>(v: PicklistValue<T>, items: readonly T[]): PicklistValue<T> {
  const r = move(v.target, v.source, items);
  return { source: r.to, target: r.from };
}

export function moveAllToTarget<T>(v: PicklistValue<T>, only?: readonly T[]): PicklistValue<T> {
  return moveToTarget(v, only ?? v.source);
}

export function moveAllToSource<T>(v: PicklistValue<T>, only?: readonly T[]): PicklistValue<T> {
  return moveToSource(v, only ?? v.target);
}

/** Moves the item from `from` to `to` (clamped indices; never throws). */
export function reorderList<T>(list: readonly T[], de: number, to: number): T[] {
  const l = [...list];
  if (!l.length) return l;
  const a = Math.max(0, Math.min(de, l.length - 1));
  const b = Math.max(0, Math.min(to, l.length - 1));
  const [item] = l.splice(a, 1);
  l.splice(b, 0, item);
  return l;
}

/** Accent- and case-insensitive filter; an empty term returns everything (a copy). */
export function filterItems<T>(items: readonly T[], term: string, text: (item: T) => string): T[] {
  const t = normalize(term.trim());
  return t ? items.filter((i) => normalize(text(i)).includes(t)) : [...items];
}
