/**
 * Períodos de relatório (mês, trimestre, ano ou intervalo livre) com datas
 * `AAAA-MM-DD` no fuso local — as mesmas do `DateField` e do `toDate`.
 */
import { dateFormat, activeLanguage, interpolate, type Language } from '../i18n/languages';
import { getMessages } from '../i18n/messages';
import { toDate } from './time';

export type PeriodType = 'month' | 'quarter' | 'year' | 'custom';

export interface Period {
  type: PeriodType;
  /** Primeiro dia, `AAAA-MM-DD`. */
  from: string;
  /** Último dia (inclusive), `AAAA-MM-DD`. */
  until: string;
}

const p2 = (n: number) => String(n).padStart(2, '0');

/** `Date` → `AAAA-MM-DD` no fuso local. */
export function isoDate(d: Date): string {
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
}

/** O mês, o trimestre ou o ano que contém `date` (padrão: hoje). */
export function periodOf(tipo: Exclude<PeriodType, 'custom'>, data: Date | string = new Date()): Period {
  const d = toDate(data);
  const ano = d.getFullYear();
  const mes = tipo === 'year' ? 0 : tipo === 'quarter' ? Math.floor(d.getMonth() / 3) * 3 : d.getMonth();
  const meses = tipo === 'year' ? 12 : tipo === 'quarter' ? 3 : 1;
  return { type: tipo, from: isoDate(new Date(ano, mes, 1)), until: isoDate(new Date(ano, mes + meses, 0)) };
}

/**
 * Anda `passos` períodos para a frente (ou para trás, se negativo). O
 * personalizado anda pelo próprio tamanho: 10 dias viram os 10 seguintes.
 */
export function shiftPeriod(p: Period, passos: number): Period {
  if (p.type === 'custom') {
    const de = toDate(p.from);
    const ate = toDate(p.until);
    const dias = Math.round((Date.UTC(ate.getFullYear(), ate.getMonth(), ate.getDate()) - Date.UTC(de.getFullYear(), de.getMonth(), de.getDate())) / 86_400_000) + 1;
    const novoDe = new Date(de.getFullYear(), de.getMonth(), de.getDate() + dias * passos);
    const novoAte = new Date(novoDe.getFullYear(), novoDe.getMonth(), novoDe.getDate() + dias - 1);
    return { type: 'custom', from: isoDate(novoDe), until: isoDate(novoAte) };
  }
  const d = toDate(p.from);
  const meses = p.type === 'year' ? 12 : p.type === 'quarter' ? 3 : 1;
  return periodOf(p.type, new Date(d.getFullYear(), d.getMonth() + meses * passos, 1));
}

/** `date` cai dentro do período (as pontas contam). */
export function inPeriod(data: Date | string, p: Period): boolean {
  const iso = typeof data === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data) ? data : isoDate(toDate(data));
  return iso >= p.from && iso <= p.until;
}

/**
 * "novembro de 2026" · "3º trimestre de 2026" · "2026" · "5 de nov. a 14 de nov. de 2026".
 * `curto` tira o ano do mês e do trimestre quando é o ano de `now`.
 * `language` (padrão: o idioma ativo do app, `en` fora do provedor): "November 2026", "Q3 2026", "Nov 5 – Nov 14, 2026".
 */
export function periodLabel(p: Period, opcoes: { curto?: boolean; now?: Date; language?: Language } = {}): string {
  const idioma = opcoes.language ?? activeLanguage();
  const t = getMessages(idioma).periodo;
  const mes = (d: Date) => dateFormat(idioma, { month: 'long' }).format(d);
  const diaMes = (d: Date) => dateFormat(idioma, { day: 'numeric', month: 'short' }).format(d);
  const de = toDate(p.from);
  const ate = toDate(p.until);
  const ano = de.getFullYear();
  const mesmoAno = !!opcoes.curto && ano === (opcoes.now ?? new Date()).getFullYear();
  if (p.type === 'year') return String(ano);
  if (p.type === 'month') return mesmoAno ? mes(de) : interpolate(t.mesAno, { mes: mes(de), ano });
  if (p.type === 'quarter') {
    const n = Math.floor(de.getMonth() / 3) + 1;
    return interpolate(mesmoAno ? t.trimestreN : t.trimestreAno, { n, ano });
  }
  const comAno = (d: Date) => interpolate(t.diaAno, { dia: diaMes(d), ano: d.getFullYear() });
  if (p.from === p.until) return comAno(de);
  return interpolate(t.intervalo, { de: ano === ate.getFullYear() ? diaMes(de) : comAno(de), ate: comAno(ate) });
}

/** Cada mês do período, como o primeiro dia (`AAAA-MM-01`): o eixo X de um gráfico mensal. */
export function monthsInPeriod(p: Period): string[] {
  const de = toDate(p.from);
  const ate = toDate(p.until);
  const lista: string[] = [];
  for (let d = new Date(de.getFullYear(), de.getMonth(), 1); d <= ate; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) lista.push(isoDate(d));
  return lista;
}
