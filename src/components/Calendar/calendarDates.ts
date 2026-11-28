/* Date math used by Calendar and MiniCalendar (always in local time). */

import { weekdayNames, dateFormat, type Language } from '../../i18n/languages';
import type { Messages } from '../../i18n/pt-BR';
import { getMessages } from '../../i18n/messages';

// Formatters and texts of the render language: Calendar and
// MiniCalendar call `usarIdiomaCalendario` before drawing (there's one language
// per app). In pt-BR, short day names stay as always (dom, seg…).
const NOMES_PT = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const CURTOS_PT = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

export let NOMES_DIA = NOMES_PT;
export let CURTOS_DIA = CURTOS_PT;
export let MES = dateFormat('pt-BR', { month: 'long', year: 'numeric' });
export let DIA_LONGO = dateFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
export let HORA = dateFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });
export let SEMANA_TITULO = dateFormat('pt-BR', { day: 'numeric', month: 'short' });
export let DIA_TITULO = dateFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export let TXT: Messages['calendario'] = getMessages('pt-BR').calendario;
let atual: Language = 'pt-BR';

/** Internal: switches formatters and texts to the active language. */
export function usarIdiomaCalendario(idioma: Language): void {
  TXT = getMessages(idioma).calendario;
  if (idioma === atual) return;
  atual = idioma;
  const pt = idioma === 'pt-BR';
  NOMES_DIA = pt ? NOMES_PT : weekdayNames(idioma, 'long');
  CURTOS_DIA = pt ? CURTOS_PT : weekdayNames(idioma, 'short').map((d) => d.replace('.', ''));
  MES = dateFormat(idioma, { month: 'long', year: 'numeric' });
  DIA_LONGO = dateFormat(idioma, { weekday: 'long', day: 'numeric', month: 'long' });
  HORA = dateFormat(idioma, { hour: '2-digit', minute: '2-digit' });
  SEMANA_TITULO = dateFormat(idioma, { day: 'numeric', month: 'short' });
  DIA_TITULO = dateFormat(idioma, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

export const meiaNoite = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const somaDias = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/** Same time, `n` days later (by the calendar, not by 24 h). */
export const somaDiasHora = (d: Date, n: number, minutos = 0) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes() + minutos, d.getSeconds());
export const mesmoDia = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
/** Calendar days from `a` to `b`. */
export const difDias = (b: Date, a: Date) => Math.round((meiaNoite(b).getTime() - meiaNoite(a).getTime()) / 86400000);
export const chave = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
export const deChave = (k: string) => {
  const [a, m, d] = k.split('-').map(Number);
  return new Date(a, m, d);
};
export const primeiraMaiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const inicioDaSemana = (d: Date, inicioSemana: 0 | 1) => somaDias(d, -((d.getDay() - inicioSemana + 7) % 7));

/** The 6 weeks (42 days) showing `ref`'s month, starting on `weekStart`. */
export function gradeDoMes(ref: Date, inicioSemana: 0 | 1): Date[] {
  const inicio = inicioDaSemana(new Date(ref.getFullYear(), ref.getMonth(), 1), inicioSemana);
  return Array.from({ length: 42 }, (_, i) => somaDias(inicio, i));
}

/** Day the keys of a month grid lead to (arrows, Home/End, Page Up/Down), or `null` for another key. */
export function diaPelaTecla(tecla: string, dia: Date, inicioSemana: 0 | 1): Date | null {
  const passos: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
  const pos = (dia.getDay() - inicioSemana + 7) % 7;
  if (tecla in passos) return somaDias(dia, passos[tecla]);
  if (tecla === 'Home') return somaDias(dia, -pos);
  if (tecla === 'End') return somaDias(dia, 6 - pos);
  if (tecla === 'PageUp' || tecla === 'PageDown') return new Date(dia.getFullYear(), dia.getMonth() + (tecla === 'PageUp' ? -1 : 1), Math.min(dia.getDate(), 28));
  return null;
}
