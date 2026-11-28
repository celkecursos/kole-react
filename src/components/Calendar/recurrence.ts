import type { CalendarEvent } from './Calendar';
import { chave, meiaNoite, somaDias } from './calendarDates';

export interface RecurrenceRule {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  /** A cada quantos dias, semanas, meses ou anos. Padrão: `1`. */
  range?: number;
  /** Semanal: dias da semana (`0` = domingo … `6` = sábado). Padrão: o dia do `start`. */
  weekdays?: number[];
  /** Último dia possível (inclusive). */
  until?: Date;
  /** Número de ocorrências, contadas desde o início da série (as `exceptions` também contam). */
  times?: number;
  /** Dias que a série pula (ex.: a ocorrência foi apagada ou movida sozinha). */
  exceptions?: Date[];
}

const p2 = (n: number) => String(n).padStart(2, '0');
/** Teto de segurança: uma série sem fim nunca passa disso dentro de um período. */
const MAX_PASSOS = 20000;

/**
 * Ocorrências de um evento que se repete dentro do período (fim exclusivo), prontas
 * para o `Calendar`. Cada uma ganha `id` `"<id>@aaaa-mm-dd"`, `recurrence: true` e
 * `series` com o `id` do evento base; o horário e a duração são os do evento base.
 *
 * Mensal no dia 31 (ou anual em 29 de fevereiro) pula os meses (anos) sem esse dia.
 * Use com o `onPeriodChange` do calendário: calcule só o período visível.
 */
export function expandRecurrence(base: CalendarEvent, regra: RecurrenceRule, periodo: { start: Date; end: Date }): CalendarEvent[] {
  const intervalo = Math.max(1, Math.floor(regra.range ?? 1));
  const d0 = meiaNoite(base.start);
  const duracao = base.end ? base.end.getTime() - base.start.getTime() : undefined;
  const pular = new Set((regra.exceptions ?? []).map(chave));
  const ate = regra.until ? meiaNoite(regra.until) : null;
  const saida: CalendarEvent[] = [];
  let n = 0;

  /** Registra o dia; `false` quando a série acabou. */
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
        // mês sem esse dia: pula, mas para se já passou do período
        if (alvo >= periodo.end || (ate && alvo > ate)) break;
        continue;
      }
      if (!emitir(dia)) break;
    }
  }
  return saida;
}
