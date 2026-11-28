/**
 * Relative time ("5 min ago", "yesterday", "in 3 days") and the status of
 * a deadline (overdue, due today, soon). `YYYY-MM-DD` dates apply in local
 * time (not in UTC, as `new Date('2026-11-13')` would).
 */

import { dateFormat, activeLanguage, interpolate, pluralize, type Language } from '../i18n/languages';
import { getMessages } from '../i18n/messages';

const DIA_MS = 86_400_000;

/** `Date`, full ISO or just the date (`YYYY-MM-DD`, read in local time). */
export function toDate(valor: Date | string): Date {
  if (valor instanceof Date) return valor;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor.trim());
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(valor);
}

/** Calendar days from `from` to `until` (negative if `until` is before), ignoring the time. */
export function daysBetween(de: Date | string, ate: Date | string): number {
  const a = toDate(de);
  const b = toDate(ate);
  // at noon: daylight saving changes neither remove nor add a day
  const ua = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const ub = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((ub - ua) / DIA_MS);
}

/** `13/11` in the same year as `now`; `13/11/2025` in another. */
export function shortDate(valor: Date | string, agora: Date = new Date(), idioma: Language = activeLanguage()): string {
  const d = toDate(valor);
  const mesmoAno = d.getFullYear() === agora.getFullYear();
  return dateFormat(idioma, { day: '2-digit', month: '2-digit', ...(mesmoAno ? {} : { year: 'numeric' }) }).format(d);
}

/** `13/11/2026` (pt-BR) · `11/13/2026` (en) · `13/11/2026` (es). */
function dataNumerica(d: Date, idioma: Language): string {
  return dateFormat(idioma, { day: '2-digit', month: '2-digit', year: 'numeric' }).format(d);
}

/**
 * How much time is left or has passed: "just now", "5 min ago", "2 h ago",
 * "yesterday", "3 days ago", "2 months ago", "in 10 min", "tomorrow", "in 4 days"…
 */
export function relativeTime(valor: Date | string, agora: Date = new Date(), idioma: Language = activeLanguage()): string {
  const t = getMessages(idioma).tempo;
  const d = toDate(valor);
  const seg = (agora.getTime() - d.getTime()) / 1000;
  const passado = seg >= 0;
  const abs = Math.abs(seg);
  const fmt = (quanto: string) => interpolate(passado ? t.passado : t.futuro, { quanto });
  if (abs < 60) return t.agora;
  if (abs < 3600) return fmt(`${Math.floor(abs / 60)} ${t.minutos}`);
  if (abs < 86_400) return fmt(`${Math.floor(abs / 3600)} ${t.horas}`);
  const dias = Math.abs(daysBetween(d, agora));
  if (dias <= 1) return passado ? t.ontem : t.amanha;
  if (dias < 30) return fmt(pluralize(idioma, dias, t.dias));
  const meses = Math.floor(dias / 30);
  if (meses < 12) return fmt(pluralize(idioma, meses, t.meses));
  const anos = Math.floor(dias / 365);
  return fmt(pluralize(idioma, anos, t.anos));
}

export type DueStatus = 'overdue' | 'today' | 'soon' | 'on-time';

export interface DueInfo {
  status: DueStatus;
  /** Days from today to the due date (negative = overdue). */
  days: number;
  /** Short, for the badge: "Atrasado", "Hoje", "Amanhã", "13/11". */
  label: string;
  /** Spelled out, for the tooltip and screen readers: "Venceu há 2 dias (11/11/2026)". */
  description: string;
}

/**
 * Status of a due date relative to today. `soonDays` = how many days
 * before it becomes "soon" (default: 2).
 */
export function dueStatus(vencimento: Date | string, agora: Date = new Date(), emBreve = 2, idioma: Language = activeLanguage()): DueInfo {
  const t = getMessages(idioma).tempo;
  const d = toDate(vencimento);
  const dias = daysBetween(agora, d);
  const data = dataNumerica(d, idioma);
  if (dias < 0) {
    const quando = dias === -1 ? t.ontem : interpolate(t.passado, { quanto: pluralize(idioma, -dias, t.dias) });
    return { status: 'overdue', days: dias, label: t.atrasado, description: interpolate(t.venceu, { quando, data }) };
  }
  if (dias === 0) return { status: 'today', days: dias, label: t.hoje, description: interpolate(t.venceHoje, { data }) };
  const situacao: DueStatus = dias <= emBreve ? 'soon' : 'on-time';
  const rotulo = dias === 1 ? t.amanhaRotulo : shortDate(d, agora, idioma);
  const quando = dias === 1 ? t.amanha : interpolate(t.futuro, { quanto: pluralize(idioma, dias, t.dias) });
  return { status: situacao, days: dias, label: rotulo, description: interpolate(t.vence, { quando, data }) };
}
