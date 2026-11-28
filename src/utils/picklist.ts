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
function mover<T>(de: readonly T[], para: readonly T[], itens: readonly T[]) {
  const s = new Set(itens);
  return { de: de.filter((i) => !s.has(i)), para: [...para, ...de.filter((i) => s.has(i))] };
}

export function moveToTarget<T>(v: PicklistValue<T>, itens: readonly T[]): PicklistValue<T> {
  const r = mover(v.source, v.target, itens);
  return { source: r.de, target: r.para };
}

export function moveToSource<T>(v: PicklistValue<T>, itens: readonly T[]): PicklistValue<T> {
  const r = mover(v.target, v.source, itens);
  return { source: r.para, target: r.de };
}

export function moveAllToTarget<T>(v: PicklistValue<T>, apenas?: readonly T[]): PicklistValue<T> {
  return moveToTarget(v, apenas ?? v.source);
}

export function moveAllToSource<T>(v: PicklistValue<T>, apenas?: readonly T[]): PicklistValue<T> {
  return moveToSource(v, apenas ?? v.target);
}

/** Moves the item from `from` to `to` (clamped indices; never throws). */
export function reorderList<T>(lista: readonly T[], de: number, para: number): T[] {
  const l = [...lista];
  if (!l.length) return l;
  const a = Math.max(0, Math.min(de, l.length - 1));
  const b = Math.max(0, Math.min(para, l.length - 1));
  const [item] = l.splice(a, 1);
  l.splice(b, 0, item);
  return l;
}

/** Accent- and case-insensitive filter; an empty term returns everything (a copy). */
export function filterItems<T>(itens: readonly T[], termo: string, texto: (item: T) => string): T[] {
  const t = normalize(termo.trim());
  return t ? itens.filter((i) => normalize(texto(i)).includes(t)) : [...itens];
}
