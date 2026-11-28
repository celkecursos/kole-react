/**
 * Tempo relativo em pt-BR ("há 5 min", "ontem", "em 3 dias") e situação de
 * um prazo (atrasado, vence hoje, em breve). Datas `AAAA-MM-DD` valem no fuso
 * local (não em UTC, como o `new Date('2026-11-13')` faria).
 */

import { dateFormat, activeLanguage, interpolate, pluralize, type Language } from '../i18n/languages';
import { getMessages } from '../i18n/messages';

const DIA_MS = 86_400_000;

/** `Date`, ISO completo ou só a data (`AAAA-MM-DD`, lida no fuso local). */
export function toDate(valor: Date | string): Date {
  if (valor instanceof Date) return valor;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor.trim());
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(valor);
}

/** Dias de calendário de `from` até `until` (negativo se `until` é antes), ignorando a hora. */
export function daysBetween(de: Date | string, ate: Date | string): number {
  const a = toDate(de);
  const b = toDate(ate);
  // pelo meio-dia: a troca de horário de verão não tira nem põe um dia
  const ua = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const ub = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((ub - ua) / DIA_MS);
}

/** `13/11` no mesmo ano de `now`; `13/11/2025` em outro. */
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
 * Quanto tempo falta ou passou: "agora mesmo", "há 5 min", "há 2 h",
 * "ontem", "há 3 dias", "há 2 meses", "em 10 min", "amanhã", "em 4 dias"…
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
  /** Dias de hoje até o vencimento (negativo = atrasado). */
  days: number;
  /** Curto, para o selo: "Atrasado", "Hoje", "Amanhã", "13/11". */
  label: string;
  /** Por extenso, para dica e leitor de tela: "Venceu há 2 dias (11/11/2026)". */
  description: string;
}

/**
 * Situação de um vencimento em relação a hoje. `soonDays` = quantos dias
 * antes passa a ser "em breve" (padrão: 2).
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
