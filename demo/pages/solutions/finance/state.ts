import { useSyncExternalStore } from 'react';
import { isoDate, periodOf, sumCurrency, dueStatus, type Period, type Severity } from '../../../../src';
import { CATEGORIES, ACCOUNTS, ENTRIES, GOALS, day, today, type Category, type Account, type Space, type Transaction, type Goal } from './data';

// Solution state, shared across screens (and with the top switcher):
// the space, the period and the records survive page changes. In a
// real system, this would come from the server.

interface State {
  space: Space;
  period: Period;
  entries: Transaction[];
  goals: Goal[];
  /** Budget per category (overrides the category default). */
  budgets: Record<string, number>;
  /** Filter another screen asks for when opening the transactions (e.g. a click on a slice). */
  initialFilter: InitialFilter | null;
}

export interface InitialFilter {
  category?: string;
  account?: string;
}

let state: State = {
  space: 'personal',
  period: periodOf('month', today()),
  entries: ENTRIES,
  goals: GOALS,
  budgets: {},
  initialFilter: null,
};
const listeners = new Set<() => void>();

function change(f: (e: State) => Partial<State>) {
  state = { ...state, ...f(state) };
  listeners.forEach((o) => o());
}

export function useFinance() {
  return useSyncExternalStore(
    (o) => {
      listeners.add(o);
      return () => listeners.delete(o);
    },
    () => state,
  );
}

export const actions = {
  swapSpacing: (space: Space) => change(() => ({ space })),
  changePeriod: (period: Period) => change(() => ({ period })),
  save: (updated: Transaction[]) =>
    change((e) => {
      const ids = new Set(updated.map((l) => l.id));
      return { entries: [...e.entries.filter((l) => !ids.has(l.id)), ...updated].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)) };
    }),
  remove: (ids: string[]) => change((e) => ({ entries: e.entries.filter((l) => !ids.includes(l.id)) })),
  checkPaid: (ids: string[], paid = true) => change((e) => ({ entries: e.entries.map((l) => (ids.includes(l.id) ? { ...l, paid } : l)) })),
  setBudget: (category: string, value: number) => change((e) => ({ budgets: { ...e.budgets, [category]: value } })),
  saveMeta: (goal: Goal) => change((e) => ({ goals: e.goals.some((m) => m.id === goal.id) ? e.goals.map((m) => (m.id === goal.id ? goal : m)) : [...e.goals, goal] })),
  filterRequest: (initialFilter: InitialFilter | null) => change(() => ({ initialFilter })),
  deleteMeta: (id: string) => change((e) => ({ goals: e.goals.filter((m) => m.id !== id) })),
};

// ---------- consultas ----------

const ACCOUNT = new Map(ACCOUNTS.map((c) => [c.id, c]));
const CATEGORY = new Map(CATEGORIES.map((c) => [c.id, c]));
export const account = (id?: string): Account | undefined => (id ? ACCOUNT.get(id) : undefined);
export const categoria = (id?: string): Category | undefined => (id ? CATEGORY.get(id) : undefined);
export const accountsOf = (space: Space) => ACCOUNTS.filter((c) => c.space === space);
export const categoriesOf = (space: Space, type?: 'income' | 'expense') => CATEGORIES.filter((c) => c.space === space && (!type || c.type === type));
export const budgetOf = (c: Category, budgets: Record<string, number>) => budgets[c.id] ?? c.budget ?? 0;

/** How much the transaction moves the account balance (0 if it doesn't touch it). */
export function effect(l: Transaction, accountId: string): number {
  if (l.type === 'transfer') return l.account === accountId ? -l.value : l.targetAccount === accountId ? l.value : 0;
  if (l.account !== accountId) return 0;
  return l.type === 'income' ? l.value : -l.value;
}

/** Account balance at the end of day `ate` (default: today), counting only what was paid. */
export function accountBalance(c: Account, entries: Transaction[], until = day(0)): number {
  return sumCurrency([c.initialBalance, ...entries.filter((l) => l.paid && l.date <= until).map((l) => effect(l, c.id))]);
}

/** Income (+) or expense (−); a transfer isn't a result (stays 0). */
export const result = (l: Transaction) => (l.type === 'income' ? l.value : l.type === 'expense' ? -l.value : 0);

export type Situacao = 'paid' | 'received' | 'overdue' | 'today' | 'pending';

export function status(l: Transaction): Situacao {
  if (l.paid) return l.type === 'income' ? 'received' : 'paid';
  const s = dueStatus(l.date, today()).status;
  return s === 'overdue' ? 'overdue' : s === 'today' ? 'today' : 'pending';
}

export const STATUSES: Record<Situacao, { label: string; severity: Severity; icon: string }> = {
  paid: { label: 'Pago', severity: 'success', icon: 'circle-check' },
  received: { label: 'Recebido', severity: 'success', icon: 'circle-check' },
  overdue: { label: 'Atrasado', severity: 'danger', icon: 'circle-alert' },
  today: { label: 'Vence hoje', severity: 'warning', icon: 'clock' },
  pending: { label: 'Pendente', severity: 'info', icon: 'clock' },
};

/** E.g. "receivable" / "payable" of a pending one; a pending transfer counts as payable. */
export const receivable = (l: Transaction) => l.type === 'income';

/** A card purchase isn't paid on its own: it goes into the statement (which is what falls due). */
export const paysItself = (l: Transaction) => !(l.type === 'expense' && account(l.account)?.type === 'card');

/** "1 lançamento" · "3 lançamentos". */
/** `3 lançamentos`; `tc` (from `useT()`) translates the word. */
export const qtdLancamentos = (n: number, tc: <T>(text: T) => T = (text) => text) => `${n} ${n === 1 ? tc('lançamento') : tc('lançamentos')}`;

export const ofSpace = (entries: Transaction[], space: Space) => entries.filter((l) => l.space === space);
export const inRange = (entries: Transaction[], p: { from: string; until: string }) => entries.filter((l) => l.date >= p.from && l.date <= p.until);

export function totals(entries: Transaction[]) {
  const income = sumCurrency(entries.filter((l) => l.type === 'income').map((l) => l.value));
  const expenses = sumCurrency(entries.filter((l) => l.type === 'expense').map((l) => l.value));
  return { income, expenses, balance: sumCurrency([income, -expenses]) };
}

/** Same range as the period, shifted by `meses` (to compare with the previous one). */
export function shiftedRange(p: Period, months: number) {
  const de = new Date(`${p.from}T00:00`);
  const until = new Date(`${p.until}T00:00`);
  const newFrom = new Date(de.getFullYear(), de.getMonth() + months, de.getDate());
  // end of month stays end of month (31/03 − 1 month = 28/02)
  const monthEnd = until.getDate() === new Date(until.getFullYear(), until.getMonth() + 1, 0).getDate();
  const newUntil = monthEnd ? new Date(until.getFullYear(), until.getMonth() + months + 1, 0) : new Date(until.getFullYear(), until.getMonth() + months, until.getDate());
  return { from: isoDate(newFrom), until: isoDate(newUntil) };
}

/** Expenses summed by category, from largest to smallest. */
export function byCategory(entries: Transaction[], type: 'income' | 'expense') {
  const map = new Map<string, number>();
  for (const l of entries) if (l.type === type && l.category) map.set(l.category, (map.get(l.category) ?? 0) + l.value);
  return [...map.entries()]
    .map(([id, value]) => ({ category: categoria(id)!, value: Math.round(value * 100) / 100 }))
    .sort((a, b) => b.value - a.value);
}
