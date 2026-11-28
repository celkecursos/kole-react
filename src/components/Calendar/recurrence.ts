import type { CalendarEvent } from './Calendar';
import { chave, meiaNoite, somaDias } from './calendarDates';

export interface RecurrenceRule {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  /** Every how many days, weeks, months or years. Default: `1`. */
  range?: number;
  /** Weekly: days of the week (`0` = Sunday … `6` = Saturday). Default: the day of `start`. */
  weekdays?: number[];
  /** Last possible day (inclusive). */
  until?: Date;
  /** Number of occurrences, counted from the start of the series (the `exceptions` also count). */
  times?: number;
  /** Days the series skips (e.g. the occurrence was deleted or moved on its own). */
  exceptions?: Date[];
}

const p2 = (n: number) => String(n).padStart(2, '0');
/** Safety cap: an endless series never goes beyond this within a period. */
const MAX_PASSOS = 20000;

/**
 * Occurrences of a recurring event within the period (end exclusive), ready
 * for `Calendar`. Each one gets `id` `"<id>@yyyy-mm-dd"`, `recurrence: true` and
 * `series` with the base event's `id`; time and duration are the base event's.
 *
 * Monthly on day 31 (or yearly on February 29) skips the months (years) without that day.
 * Use it with the calendar's `onPeriodChange`: compute only the visible period.
 */
export function expandRecurrence(base: CalendarEvent, regra: RecurrenceRule, periodo: { start: Date; end: Date }): CalendarEvent[] {
  const intervalo = Math.max(1, Math.floor(regra.range ?? 1));
  const d0 = meiaNoite(base.start);
  const duracao = base.end ? base.end.getTime() - base.start.getTime() : undefined;
  const pular = new Set((regra.exceptions ?? []).map(chave));
  const ate = regra.until ? meiaNoite(regra.until) : null;
  const saida: CalendarEvent[] = [];
  let n = 0;

  /** Records the day; `false` when the series is over. */
  const emitir = (dia: Date) => {
    if (regra.times != null && n >= regra.times) return false;
    if ((ate && dia > ate) || dia >= periodo.end) return false;
    n++;
    if (pular.has(chave(dia))) return true;
    const inicio = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), base.start.getHours(), base.start.getMinutes(), base.start.getSeconds());
    const fim = duracao != null ? new Date(inicio.getTime() + duracao) : undefined;
    const termina = fim ?? inicio;
    if (termina > periodo.start || inicio >= periodo.start) {
      saida.push({
        ...base,
        id: `${base.id}@${dia.getFullYear()}-${p2(dia.getMonth() + 1)}-${p2(dia.getDate())}`,
        start: inicio,
        end: fim,
        recurrence: true,
        series: base.id,
      });
    }
    return true;
  };

  if (regra.frequency === 'daily') {
    for (let k = 0; k < MAX_PASSOS; k++) if (!emitir(somaDias(d0, k * intervalo))) break;
  } else if (regra.frequency === 'weekly') {
    const dias = [...new Set(regra.weekdays?.length ? regra.weekdays : [d0.getDay()])].filter((d) => d >= 0 && d <= 6).sort((a, b) => a - b);
    const domingo = somaDias(d0, -d0.getDay());
    externo: for (let s = 0; s < MAX_PASSOS && dias.length; s++) {
      for (const ds of dias) {
        const dia = somaDias(domingo, s * 7 * intervalo + ds);
        if (dia < d0) continue;
        if (!emitir(dia)) break externo;
      }
    }
  } else {
    const meses = regra.frequency === 'monthly' ? intervalo : intervalo * 12;
    for (let k = 0; k < MAX_PASSOS; k++) {
      const alvo = new Date(d0.getFullYear(), d0.getMonth() + k * meses, 1);
      const dia = new Date(alvo.getFullYear(), alvo.getMonth(), d0.getDate());
      if (dia.getMonth() !== alvo.getMonth()) {
        // month without that day: skip it, but stop if already past the period
        if (alvo >= periodo.end || (ate && alvo > ate)) break;
        continue;
      }
      if (!emitir(dia)) break;
    }
  }
  return saida;
}
