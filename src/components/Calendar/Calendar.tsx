import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent as PointerEventReact, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import { Tabs, Tab } from '../Tabs/Tabs';
import { Button } from '../Button/Button';
import { Dialog } from '../Dialog/Dialog';
import { Skeleton } from '../Skeleton/Skeleton';
import { EmptyState } from '../EmptyState/EmptyState';
import {
  CURTOS_DIA,
  DIA_LONGO,
  DIA_TITULO,
  HORA,
  MES,
  NOMES_DIA,
  SEMANA_TITULO,
  TXT,
  usarIdiomaCalendario,
  chave,
  deChave,
  diaPelaTecla,
  difDias,
  gradeDoMes,
  inicioDaSemana,
  meiaNoite,
  mesmoDia,
  primeiraMaiuscula,
  somaDias,
  somaDiasHora,
} from './calendarDates';
import './Calendar.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { interpolate, pluralize } from '../../i18n/languages';

/** `primary`, `success`, `warning`, `danger`, `info`, `featured` or a chart series (`chart-1` to `chart-6`). */
export type EventColor = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'accent' | 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5' | 'chart-6';

export interface CalendarEvent {
  id: string | number;
  title: string;
  start: Date;
  /** Without `end`, the event takes only the start time (or day). */
  end?: Date;
  /** Event with no time (shows first on the day, without a time). */
  allDay?: boolean;
  /** Default: `primary`. */
  color?: EventColor;
  /** Small text in the list view (e.g. "Entrega", "Reunião"). */
  category?: string;
  /** Shows the repeat icon (`expandRecurrence` already sets it). */
  recurrence?: boolean;
  /** Id of a series' base event (`expandRecurrence` fills it in): the app knows which series to change. */
  series?: string | number;
  /** With `onEventChange`, this event can't be dragged or stretched. */
  fixed?: boolean;
}

/** Provisional event, drawn dashed (e.g. the one from the open new-event form). */
export interface CalendarDraft {
  start: Date;
  end?: Date;
  /** Default: "(sem título)". */
  title?: string;
  color?: EventColor;
  allDay?: boolean;
}

/** Range picked in the time grid (end exclusive). */
export interface TimeRange {
  start: Date;
  end: Date;
}

/** New time of a dragged or resized event. */
export interface EventChange {
  start: Date;
  end?: Date;
  /** `move`: changed day or time, with the same duration; `resize`: only the end changed. */
  type: 'move' | 'resize';
}

export type CalendarView = 'month' | 'week' | 'day' | 'list';

export interface CalendarPeriod {
  start: Date;
  /** Exclusive: the first day after the period. */
  end: Date;
  view: CalendarView;
}

export interface CalendarProps {
  events: CalendarEvent[];
  /** Month shown at the start. Default: today. */
  defaultDate?: Date;
  /** Default: `month`. */
  defaultView?: CalendarView;
  /** Views offered on the bar. Default: month, week, day and list. */
  views?: CalendarView[];
  /** First day of the week: `0` = Sunday (default), `1` = Monday. */
  weekStart?: 0 | 1;
  /** Events per day in the month view before "+N more". Default: `3`. */
  maxPerDay?: number;
  /** The visible period changed: the app fetches its events. Also called on mount. */
  onPeriodChange?: (periodo: CalendarPeriod) => void;
  onDayClick?: (dia: Date) => void;
  onEventClick?: (evento: CalendarEvent) => void;
  loading?: boolean;
  /** List view with no events in the month. */
  emptyText?: string;
  /** Calendar name for screen readers. */
  label?: string;
  /** The calendar's "today" (for tests). Default: the current date. */
  today?: Date;
  /** Week and day: first and last hour of the time range. Default: 7 and 21. */
  startTime?: number;
  endTime?: number;
  /** Week and day: click on an empty slot, rounded to the half hour (e.g. create an event there). */
  onTimeClick?: (dataHora: Date) => void;
  /** Time of the "now" line (for tests). Default: the current time, updated every minute. */
  now?: Date;
  /**
   * Turns on dragging: the event moves to another day (month) or time (week and day, in 15-minute steps), and
   * the block's bottom edge stretches the duration. On touch, hold the event before dragging. On the
   * keyboard: Alt+arrows move and Alt+Shift+↑↓ stretch. The app saves the change and returns the new event in
   * `events`; until then the calendar shows the event where it was.
   */
  onEventChange?: (evento: CalendarEvent, mudanca: EventChange) => void;
  /**
   * Week and day: dragging over empty slots picks a range (in 15-minute steps), and a click picks the half
   * hour. On the keyboard, Shift+↑↓ on the cursor widen the range and Enter confirms. With it, click and
   * Enter on the time range call this, not `onTimeClick`.
   */
  onTimeSelect?: (intervalo: TimeRange) => void;
  /** Provisional, dashed event, in any view (e.g. while the new event form is open). */
  draft?: CalendarDraft | null;
  /** Day shown. Changing the prop takes the calendar to it (e.g. the day picked in a `MiniCalendar`). */
  date?: Date;
  className?: string;
}

/** Events of each day (a multi-day event shows in all of them), all-day first, then by time. */
function porDia(eventos: CalendarEvent[]): Map<string, CalendarEvent[]> {
  const mapa = new Map<string, CalendarEvent[]>();
  for (const e of eventos) {
    const ultimo = meiaNoite(e.end && e.end > e.start ? e.end : e.start);
    // an end at exactly midnight doesn't count the next day
    const fimReal = e.end && e.end.getHours() === 0 && e.end.getMinutes() === 0 && !mesmoDia(e.end, e.start) ? somaDias(ultimo, -1) : ultimo;
    for (let d = meiaNoite(e.start); d <= fimReal; d = somaDias(d, 1)) {
      const k = chave(d);
      if (!mapa.has(k)) mapa.set(k, []);
      mapa.get(k)!.push(e);
    }
  }
  for (const lista of mapa.values()) lista.sort((a, b) => Number(!!b.allDay) - Number(!!a.allDay) || a.start.getTime() - b.start.getTime());
  return mapa;
}

function textoHora(e: CalendarEvent) {
  if (e.allDay) return TXT.diaInteiro;
  return e.end ? `${HORA.format(e.start)}–${HORA.format(e.end)}` : HORA.format(e.start);
}

const MIN_DIA = 24 * 60;

const PASSO_MIN = 15;
const arredonda = (min: number) => Math.round(min / PASSO_MIN) * PASSO_MIN;

/** Drag in progress: the event and where it would land if dropped now. */
interface Arrasto {
  ev: CalendarEvent;
  new: EventChange;
}
type ModoArrasto = 'day' | 'time' | 'resize';
/** Starts dragging an event (`day` is the cell or column where it was grabbed). */
type IniciarArrasto = (e: PointerEventReact<HTMLElement>, ev: CalendarEvent, modo: ModoArrasto, dia: Date) => void;

const ATALHOS_MES = 'Alt+ArrowLeft Alt+ArrowRight Alt+ArrowUp Alt+ArrowDown';
const ATALHOS_HORA = 'Alt+ArrowLeft Alt+ArrowRight Alt+ArrowUp Alt+ArrowDown Alt+Shift+ArrowUp Alt+Shift+ArrowDown';

/** Elements under the pointer (including the one being dragged and those below it). */
function sobPonteiro<T>(x: number, y: number, ler: (el: HTMLElement) => T | undefined): T | undefined {
  for (const el of document.elementsFromPoint(x, y)) {
    const v = el instanceof HTMLElement ? ler(el) : undefined;
    if (v !== undefined) return v;
  }
  return undefined;
}

interface EventoPosicionado {
  ev: CalendarEvent;
  /** Minutes since the day's midnight, already clipped to the day. */
  ini: number;
  end: number;
  col: number;
  cols: number;
}

/**
 * Timed events of one day, ready for the time grid: overlapping ones sit
 * side by side, each group splitting the width into columns.
 */
function posicionar(lista: CalendarEvent[], dia: Date): EventoPosicionado[] {
  const base = meiaNoite(dia).getTime();
  const itens = lista
    .filter((e) => !e.allDay)
    .map((ev) => {
      const ini = Math.max(0, (ev.start.getTime() - base) / 60000);
      const fimBruto = ev.end && ev.end > ev.start ? (ev.end.getTime() - base) / 60000 : ini + 60;
      return { ev, ini, end: Math.min(MIN_DIA, Math.max(fimBruto, ini + 20)), col: 0, cols: 1 };
    })
    .sort((a, b) => a.ini - b.ini || b.end - a.end);
  let grupo: EventoPosicionado[] = [];
  let colunas: number[] = [];
  let fimGrupo = -1;
  const fecha = () => grupo.forEach((g) => (g.cols = colunas.length));
  for (const it of itens) {
    if (it.ini >= fimGrupo) {
      fecha();
      grupo = [];
      colunas = [];
    }
    const livre = colunas.findIndex((f) => f <= it.ini);
    it.col = livre >= 0 ? livre : colunas.length;
    colunas[it.col] = it.end;
    grupo.push(it);
    fimGrupo = Math.max(fimGrupo, it.end);
  }
  fecha();
  return itens;
}

/** Event calendar with month, week, day and list views. Events come from the app; the component only shows them and reports clicks. */
export function Calendar({
  events: eventos,
  defaultDate: dataInicial,
  defaultView: visaoInicial = 'month',
  views: visoes = ['month', 'week', 'day', 'list'],
  weekStart: inicioSemana = 0,
  maxPerDay: maxPorDia = 3,
  onPeriodChange: aoMudarPeriodo,
  onDayClick: aoClicarDia,
  onEventClick: aoClicarEvento,
  loading: carregando,
  emptyText: textoVazioProp,
  label: rotuloProp,
  today: hojeProp,
  startTime: horaInicio = 7,
  endTime: horaFim = 21,
  onTimeClick: aoClicarHorario,
  now: agoraProp,
  onEventChange: aoAlterarEvento,
  onTimeSelect: aoSelecionarHorario,
  draft: rascunho,
  date: data,
  className,
}: CalendarProps) {
  const t = useMessages();
  const idioma = useLanguage();
  usarIdiomaCalendario(idioma);
  const textoVazio = textoVazioProp ?? TXT.vazioMes;
  const rotulo = rotuloProp ?? TXT.rotulo;
  const [agoraRelogio, setAgoraRelogio] = useState(() => new Date());
  useEffect(() => {
    if (agoraProp) return;
    const t = window.setInterval(() => setAgoraRelogio(new Date()), 60000);
    return () => window.clearInterval(t);
  }, [agoraProp]);
  const agora = agoraProp ?? agoraRelogio;
  const hoje = meiaNoite(hojeProp ?? new Date());
  const [ref, setRef] = useState(() => meiaNoite(dataInicial ?? hoje));
  const [visao, setVisao] = useState<CalendarView>(visaoInicial);
  const [foco, setFoco] = useState(() => meiaNoite(dataInicial ?? hoje));
  const [diaAberto, setDiaAberto] = useState<Date | null>(null);
  const grade = useRef<HTMLDivElement>(null);
  const raiz = useRef<HTMLElement>(null);
  // focus only follows the chosen day when the change came from the keyboard (clicking doesn't steal focus)
  const peloTeclado = useRef(false);

  const dias = useMemo(() => gradeDoMes(ref, inicioSemana), [ref, inicioSemana]);
  const mapa = useMemo(() => porDia(eventos), [eventos]);
  const periodo = useMemo<CalendarPeriod>(() => {
    if (visao === 'month') return { start: dias[0], end: somaDias(dias[41], 1), view: visao };
    if (visao === 'week') {
      const ini = inicioDaSemana(ref, inicioSemana);
      return { start: ini, end: somaDias(ini, 7), view: visao };
    }
    if (visao === 'day') return { start: ref, end: somaDias(ref, 1), view: visao };
    return { start: new Date(ref.getFullYear(), ref.getMonth(), 1), end: new Date(ref.getFullYear(), ref.getMonth() + 1, 1), view: visao };
  }, [dias, ref, visao, inicioSemana]);

  // the `date` prop takes the calendar to that day (only when it changes)
  const dataMs = data ? meiaNoite(data).getTime() : null;
  useEffect(() => {
    if (dataMs == null) return;
    setRef(new Date(dataMs));
    setFoco(new Date(dataMs));
  }, [dataMs]);

  const aviso = useRef(aoMudarPeriodo);
  aviso.current = aoMudarPeriodo;
  useEffect(() => {
    aviso.current?.(periodo);
  }, [periodo.start.getTime(), periodo.end.getTime(), periodo.view]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!peloTeclado.current) return;
    peloTeclado.current = false;
    grade.current?.querySelector<HTMLElement>(`[data-day="${chave(foco)}"]`)?.focus();
  }, [foco, ref]);

  /** Previous/next: a month, a week or a day, depending on the view. */
  const irMes = (n: number) => {
    const novo =
      visao === 'week' ? somaDias(ref, 7 * n) : visao === 'day' ? somaDias(ref, n) : new Date(ref.getFullYear(), ref.getMonth() + n, 1);
    setRef(novo);
    setFoco(novo);
  };
  const unidade = visao === 'week' ? 'week' : visao === 'day' ? 'day' : 'month';
  const irHoje = () => {
    setRef(hoje);
    setFoco(hoje);
  };

  const moverFoco = (e: KeyboardEvent, dia: Date) => {
    if (e.altKey) return;
    const alvo = diaPelaTecla(e.key, dia, inicioSemana);
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      aoClicarDia?.(dia);
      return;
    }
    if (!alvo) return;
    e.preventDefault();
    peloTeclado.current = true;
    setFoco(alvo);
    if (alvo.getMonth() !== ref.getMonth() || alvo.getFullYear() !== ref.getFullYear()) setRef(new Date(alvo.getFullYear(), alvo.getMonth(), 1));
  };

  /* ---- drag and resize ---- */
  const [arrasto, setArrasto] = useState<Arrasto | null>(null);
  const [anuncio, setAnuncio] = useState('');
  // after dropping, the click the browser fires doesn't open the event
  const suprimirClique = useRef(false);
  // after moving with the keyboard, focus returns to the event when the app hands back the new list
  const focarEvento = useRef<CalendarEvent['id'] | null>(null);
  const alterar = useRef(aoAlterarEvento);
  alterar.current = aoAlterarEvento;
  const podeMover = (ev: CalendarEvent) => !!aoAlterarEvento && !ev.fixed;
  const minIni = horaInicio * 60;
  const totalMin = (horaFim - horaInicio) * 60;

  useEffect(() => {
    const id = focarEvento.current;
    if (id == null) return;
    focarEvento.current = null;
    raiz.current?.querySelector<HTMLElement>(`[data-ev="${CSS.escape(String(id))}"]`)?.focus();
  }, [eventos]);

  const descrever = (ev: CalendarEvent, m: EventChange) =>
    m.type === 'resize' && m.end
      ? interpolate(TXT.agoraTermina, { titulo: ev.title, hora: HORA.format(m.end) })
      : `${ev.title}: ${DIA_LONGO.format(m.start)}${ev.allDay ? '' : `, ${HORA.format(m.start)}`}.`;

  const confirmar = useCallback((ev: CalendarEvent, m: EventChange) => {
    if (m.start.getTime() === ev.start.getTime() && m.end?.getTime() === ev.end?.getTime()) return false;
    alterar.current?.(ev, m);
    setAnuncio(descrever(ev, m));
    return true;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const iniciarArrasto: IniciarArrasto = (e, ev, modo, dia) => {
    if (!podeMover(ev) || e.button !== 0 || !e.isPrimary) return;
    if (modo === 'resize') e.stopPropagation();
    const toque = e.pointerType !== 'mouse';
    const x0 = e.clientX;
    const y0 = e.clientY;
    /** Time-grid column under the pointer: the day and the minute (of the day) at its height. */
    const minutoEm = (x: number, y: number) =>
      sobPonteiro(x, y, (el) => {
        const col = el.dataset.col;
        if (!col) return undefined;
        const r = el.getBoundingClientRect();
        return { dia: deChave(col), min: minIni + Math.min(Math.max((y - r.top) / r.height, 0), 1) * totalMin };
      });
    const diaEm = (x: number, y: number) =>
      sobPonteiro(x, y, (el) => {
        const k = el.dataset.day ?? el.dataset.col;
        return k ? deChave(k) : undefined;
      });
    const pegou = modo === 'day' ? null : minutoEm(x0, y0);
    let ativo = false;
    let novo: EventChange | null = null;
    let espera = 0;

    const calcular = (x: number, y: number): EventChange | null => {
      if (modo === 'day') {
        const alvo = diaEm(x, y);
        if (!alvo) return novo;
        const n = difDias(alvo, dia);
        return { type: 'move', start: somaDiasHora(ev.start, n), end: ev.end && somaDiasHora(ev.end, n) };
      }
      const p = minutoEm(x, y);
      if (!p || !pegou) return novo;
      if (modo === 'time') {
        const n = difDias(p.dia, dia);
        const min = arredonda(p.min - pegou.min);
        return { type: 'move', start: somaDiasHora(ev.start, n, min), end: ev.end && somaDiasHora(ev.end, n, min) };
      }
      // resize: the end follows the pointer in its own column, 15 minutes minimum
      const fim = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), 0, arredonda(p.min));
      const minimo = new Date(ev.start.getTime() + PASSO_MIN * 60000);
      return { type: 'resize', start: ev.start, end: fim < minimo ? minimo : fim };
    };
    const ativar = () => {
      ativo = true;
      novo = { type: modo === 'resize' ? 'resize' : 'move', start: ev.start, end: ev.end };
      setArrasto({ ev, new: novo });
    };
    const mover = (p: PointerEvent) => {
      if (p.pointerId !== e.pointerId) return;
      const longe = Math.hypot(p.clientX - x0, p.clientY - y0);
      if (!ativo) {
        // touch: hold before dragging; moving before that scrolls the page
        if (toque) {
          if (longe > 8) encerrar();
          return;
        }
        if (longe < 4) return;
        ativar();
      }
      const n = calcular(p.clientX, p.clientY);
      if (n && (n.start.getTime() !== novo?.start.getTime() || n.end?.getTime() !== novo?.end?.getTime())) {
        novo = n;
        setArrasto({ ev, new: n });
      }
    };
    const soltar = (p: PointerEvent) => {
      if (p.pointerId !== e.pointerId) return;
      if (ativo) {
        suprimirClique.current = true;
        window.setTimeout(() => (suprimirClique.current = false), 0);
        if (novo) confirmar(ev, novo);
      }
      encerrar();
    };
    const tecla = (k: globalThis.KeyboardEvent) => {
      if (k.key === 'Escape') {
        k.preventDefault();
        encerrar();
      }
    };
    // while dragging by touch, the page doesn't scroll; and holding doesn't open the browser menu
    const travarRolagem = (t: TouchEvent) => ativo && t.cancelable && t.preventDefault();
    const semMenu = (m: Event) => m.preventDefault();
    const encerrar = () => {
      window.clearTimeout(espera);
      window.removeEventListener('pointermove', mover);
      window.removeEventListener('pointerup', soltar);
      window.removeEventListener('pointercancel', encerrar);
      window.removeEventListener('keydown', tecla, true);
      window.removeEventListener('touchmove', travarRolagem);
      window.removeEventListener('contextmenu', semMenu, true);
      ativo = false;
      setArrasto(null);
    };
    if (toque) espera = window.setTimeout(ativar, 350);
    window.addEventListener('pointermove', mover);
    window.addEventListener('pointerup', soltar);
    window.addEventListener('pointercancel', encerrar);
    window.addEventListener('keydown', tecla, true);
    window.addEventListener('touchmove', travarRolagem, { passive: false });
    window.addEventListener('contextmenu', semMenu, true);
  };

  /** Alt+arrows on the event: ←→ one day; ↑↓ one week (month) or 15 minutes (week and day); Alt+Shift+↑↓ resizes. */
  const teclarEvento = (e: KeyboardEvent<HTMLElement>, ev: CalendarEvent, naGradeHoras: boolean) => {
    e.stopPropagation();
    if (!e.altKey || !podeMover(ev) || !e.key.startsWith('Arrow')) return;
    const lado = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
    const vert = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
    let m: EventChange;
    if (e.shiftKey && naGradeHoras && vert && !ev.allDay) {
      const fimAtual = ev.end && ev.end > ev.start ? ev.end : new Date(ev.start.getTime() + 3600000);
      const fim = new Date(fimAtual.getTime() + vert * PASSO_MIN * 60000);
      if (fim.getTime() - ev.start.getTime() < PASSO_MIN * 60000) return;
      m = { type: 'resize', start: ev.start, end: fim };
    } else if (lado || !naGradeHoras || ev.allDay) {
      const n = lado || (naGradeHoras ? 0 : vert * 7);
      if (!n) return;
      m = { type: 'move', start: somaDiasHora(ev.start, n), end: ev.end && somaDiasHora(ev.end, n) };
    } else {
      const min = vert * PASSO_MIN;
      m = { type: 'move', start: somaDiasHora(ev.start, 0, min), end: ev.end && somaDiasHora(ev.end, 0, min) };
    }
    e.preventDefault();
    focarEvento.current = ev.id;
    // an event leaving the visible period takes the calendar along
    if (visao === 'month') {
      if (m.start.getMonth() !== ref.getMonth() || m.start.getFullYear() !== ref.getFullYear()) setRef(new Date(m.start.getFullYear(), m.start.getMonth(), 1));
    } else if (m.start < periodo.start || m.start >= periodo.end) setRef(meiaNoite(m.start));
    if (!confirmar(ev, m)) focarEvento.current = null;
  };

  const abrirEvento = (ev: CalendarEvent) => {
    if (suprimirClique.current) return;
    aoClicarEvento?.(ev);
  };

  const evRascunho = useMemo<CalendarEvent | null>(
    () => (rascunho ? { id: '__rascunho', title: rascunho.title?.trim() || TXT.semTitulo, start: rascunho.start, end: rascunho.end, color: rascunho.color, allDay: rascunho.allDay } : null),
    [rascunho],
  );
  const diasRascunho = useMemo(() => (evRascunho ? new Set(porDia([evRascunho]).keys()) : null), [evRascunho]);
  const chipRascunho = (ev: CalendarEvent) => (
    <span key="rascunho" className={cx('kl-calendar-event', 'is-rascunho', `kl-calendar-event--${ev.color ?? 'primary'}`, ev.allDay && 'is-dia-inteiro')} aria-hidden="true">
      {!ev.allDay && <span className="kl-calendar-event-time">{HORA.format(ev.start)}</span>}
      <span className="kl-calendar-event-text">{ev.title}</span>
    </span>
  );

  // where the dragged event would land: the month cells it covers
  const diasAlvo = useMemo(() => {
    if (!arrasto) return null;
    return new Set(porDia([{ ...arrasto.ev, start: arrasto.new.start, end: arrasto.new.end }]).keys());
  }, [arrasto]);

  const cabecalhos = Array.from({ length: 7 }, (_, i) => (i + inicioSemana) % 7);
  const titulo = (() => {
    if (visao === 'day') return primeiraMaiuscula(DIA_TITULO.format(ref));
    if (visao === 'week') {
      const ini = periodo.start;
      const fim = somaDias(ini, 6);
      // same month: "8 – 14 de novembro de 2026"; otherwise "29 de nov – 5 de dez de 2026"
      if (ini.getMonth() === fim.getMonth()) return interpolate(TXT.semanaMesmoMes, { ini: ini.getDate(), fim: fim.getDate(), mes: MES.format(fim) });
      return interpolate(TXT.semanaMeses, { ini: SEMANA_TITULO.format(ini).replace('.', ''), fim: SEMANA_TITULO.format(fim).replace('.', ''), ano: fim.getFullYear() });
    }
    return primeiraMaiuscula(MES.format(ref));
  })();
  /** Inline event (month, all-day strip and the "+N more" list). With `day`, it can be dragged to another day. */
  const chip = (ev: CalendarEvent, completo = false, dia?: Date, naGradeHoras = false) => {
    const movel = !!dia && podeMover(ev);
    return (
      <button
        key={ev.id}
        type="button"
        data-ev={completo ? undefined : ev.id}
        className={cx(
          'kl-calendar-event',
          `kl-calendar-event--${ev.color ?? 'primary'}`,
          ev.allDay && 'is-dia-inteiro',
          completo && 'is-completo',
          movel && 'is-movel',
          arrasto?.ev.id === ev.id && 'is-origem',
        )}
        onClick={(e) => {
          e.stopPropagation();
          if (completo) setDiaAberto(null);
          abrirEvento(ev);
        }}
        onPointerDown={movel ? (e) => iniciarArrasto(e, ev, 'day', dia) : undefined}
        onKeyDown={(e) => (movel ? teclarEvento(e, ev, naGradeHoras) : e.stopPropagation())}
        aria-keyshortcuts={movel ? ATALHOS_MES : undefined}
        title={`${ev.title} · ${textoHora(ev)}${ev.recurrence ? TXT.repeteTitulo : ''}`}
      >
        {!ev.allDay && <span className="kl-calendar-event-time">{HORA.format(ev.start)}</span>}
        <span className="kl-calendar-event-text">{ev.title}</span>
        {ev.recurrence && <SeRepete />}
      </button>
    );
  };

  // list view: days of the month with events, in order
  const diasLista = useMemo(() => {
    const ini = new Date(ref.getFullYear(), ref.getMonth(), 1);
    const fim = new Date(ref.getFullYear(), ref.getMonth() + 1, 1);
    const lista: Date[] = [];
    for (let d = ini; d < fim; d = somaDias(d, 1)) if (mapa.get(chave(d))?.length) lista.push(d);
    return lista;
  }, [mapa, ref]);

  return (
    <section ref={raiz} className={cx('kl-calendar', arrasto && 'is-arrastando', className)} aria-label={rotulo}>
      <div className="kl-calendar-bar">
        <div className="kl-calendar-nav">
          <Button label={t.comum.hoje} severity="secondary" appearance="outline" size="small" onClick={irHoje} />
          <Button icon="chevron-left" aria-label={TXT.anterior[unidade]} tooltip={TXT.anterior[unidade]} severity="secondary" appearance="text" size="small" onClick={() => irMes(-1)} />
          <Button icon="chevron-right" aria-label={TXT.proximo[unidade]} tooltip={TXT.proximo[unidade]} severity="secondary" appearance="text" size="small" onClick={() => irMes(1)} />
          <h2 className="kl-calendar-title" aria-live="polite">
            {titulo}
          </h2>
        </div>
        {visoes.length > 1 && (
          <Tabs variant="segmented" active={visao} onChange={(v) => setVisao(v as CalendarView)} label={TXT.visao}>
            {visoes.map((v) => (
              <Tab key={v} value={v} label={TXT[v]} />
            ))}
          </Tabs>
        )}
      </div>

      {carregando ? (
        <Skeleton height="32rem" />
      ) : visao === 'week' || visao === 'day' ? (
        <GradeHorarios
          days={visao === 'day' ? [ref] : Array.from({ length: 7 }, (_, i) => somaDias(periodo.start, i))}
          mapa={mapa}
          today={hoje}
          now={agora}
          startTime={horaInicio}
          endTime={horaFim}
          label={titulo}
          chip={chip}
          onDayClick={aoClicarDia}
          onEventClick={abrirEvento}
          arrasto={arrasto}
          podeMover={podeMover}
          iniciarArrasto={iniciarArrasto}
          teclarEvento={teclarEvento}
          onTimeClick={aoClicarHorario}
          onTimeSelect={aoSelecionarHorario}
          draft={evRascunho}
          chipRascunho={chipRascunho}
          onNavigate={irMes}
        />
      ) : visao === 'month' ? (
        <div ref={grade} className="kl-calendar-month" role="grid" aria-label={titulo} aria-readonly="true">
          <div className="kl-calendar-row kl-calendar-head" role="row">
            {cabecalhos.map((d) => (
              <div key={d} className="kl-calendar-head-day" role="columnheader" aria-label={NOMES_DIA[d]}>
                {CURTOS_DIA[d]}
              </div>
            ))}
          </div>
          {Array.from({ length: 6 }, (_, s) => (
            <div key={s} className="kl-calendar-row" role="row">
              {dias.slice(s * 7, s * 7 + 7).map((dia) => {
                const lista = mapa.get(chave(dia)) ?? [];
                const fora = dia.getMonth() !== ref.getMonth();
                const eHoje = mesmoDia(dia, hoje);
                const sobra = lista.length - maxPorDia;
                const visiveis = sobra > 0 ? lista.slice(0, maxPorDia - 1) : lista;
                const resto = lista.length - visiveis.length;
                return (
                  <div
                    key={chave(dia)}
                    data-day={chave(dia)}
                    role="gridcell"
                    tabIndex={mesmoDia(dia, foco) ? 0 : -1}
                    aria-selected={mesmoDia(dia, foco)}
                    aria-current={eHoje ? 'date' : undefined}
                    aria-label={`${DIA_LONGO.format(dia)}${lista.length ? `, ${pluralize(idioma, lista.length, TXT.eventos)}` : ''}`}
                    className={cx('kl-calendar-day', fora && 'is-fora', eHoje && 'is-hoje', aoClicarDia && 'is-clicavel', diasAlvo?.has(chave(dia)) && 'is-alvo')}
                    onClick={() => {
                      setFoco(dia);
                      aoClicarDia?.(dia);
                    }}
                    onKeyDown={(e) => moverFoco(e, dia)}
                  >
                    <span className="kl-calendar-num" aria-hidden="true">
                      {dia.getDate()}
                    </span>
                    <div className="kl-calendar-events">
                      {visiveis.map((ev) => chip(ev, false, dia))}
                      {evRascunho && diasRascunho?.has(chave(dia)) && chipRascunho(evRascunho)}
                      {resto > 0 && (
                        <button
                          type="button"
                          className="kl-calendar-more"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDiaAberto(dia);
                          }}
                          onKeyDown={(e) => e.stopPropagation()}
                        >
                          {interpolate(TXT.mais, { n: resto })}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      ) : diasLista.length ? (
        <ol className="kl-calendar-list">
          {diasLista.map((dia) => (
            <li key={chave(dia)} className={cx('kl-calendar-list-day', mesmoDia(dia, hoje) && 'is-hoje')}>
              <h3 className="kl-calendar-list-date">
                <span>{primeiraMaiuscula(DIA_LONGO.format(dia))}</span>
                {mesmoDia(dia, hoje) && <span className="kl-calendar-list-today">{TXT.hoje}</span>}
              </h3>
              <ul className="kl-calendar-list-events">
                {mapa.get(chave(dia))!.map((ev) => (
                  <li key={ev.id}>
                    <button type="button" className="kl-calendar-list-item" onClick={() => aoClicarEvento?.(ev)}>
                      <span className={cx('kl-calendar-dot', `kl-calendar-event--${ev.color ?? 'primary'}`)} aria-hidden="true" />
                      <span className="kl-calendar-list-time">{textoHora(ev)}</span>
                      <span className="kl-calendar-list-title">
                        {ev.title}
                        {ev.recurrence && <SeRepete />}
                      </span>
                      {ev.category && <span className="kl-calendar-list-cat">{ev.category}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      ) : (
        <EmptyState title={textoVazio} icon="calendar" />
      )}

      <span className="kl-sr" aria-live="polite">
        {anuncio}
      </span>

      <Dialog open={!!diaAberto} onClose={() => setDiaAberto(null)} title={diaAberto ? primeiraMaiuscula(DIA_LONGO.format(diaAberto)) : ''} icon="calendar" size="small">
        <div className="kl-calendar-day-all">{diaAberto && (mapa.get(chave(diaAberto)) ?? []).map((ev) => chip(ev, true))}</div>
      </Dialog>
    </section>
  );
}

/** Recurring-event icon (with text for screen readers). */
function SeRepete() {
  return (
    <span className="kl-calendar-repeat" title={TXT.repete}>
      <Icon icon="refresh-cw" />
      <span className="kl-sr">{TXT.repeteSr}</span>
    </span>
  );
}

interface GradeHorariosProps {
  days: Date[];
  mapa: Map<string, CalendarEvent[]>;
  today: Date;
  now: Date;
  startTime: number;
  endTime: number;
  label: string;
  chip: (ev: CalendarEvent, completo: boolean, dia: Date, naGradeHoras: boolean) => ReactNode;
  onDayClick?: (dia: Date) => void;
  onEventClick?: (evento: CalendarEvent) => void;
  onTimeClick?: (dataHora: Date) => void;
  onTimeSelect?: (intervalo: TimeRange) => void;
  draft: CalendarEvent | null;
  chipRascunho: (ev: CalendarEvent) => ReactNode;
  /** Leaving through the edge with the keyboard: previous or next week (or day). */
  onNavigate: (n: number) => void;
  arrasto: Arrasto | null;
  podeMover: (ev: CalendarEvent) => boolean;
  iniciarArrasto: IniciarArrasto;
  teclarEvento: (e: KeyboardEvent<HTMLElement>, ev: CalendarEvent, naGradeHoras: boolean) => void;
}

/** Week or day: all-day strip and, below it, events positioned by time. */
function GradeHorarios({
  days: dias,
  mapa,
  today: hoje,
  now: agora,
  startTime: horaInicio,
  endTime: horaFim,
  label: rotulo,
  chip,
  onDayClick: aoClicarDia,
  onEventClick: aoClicarEvento,
  onTimeClick: aoClicarHorario,
  onTimeSelect: aoSelecionarHorario,
  draft: rascunho,
  chipRascunho,
  onNavigate: aoNavegar,
  arrasto,
  podeMover,
  iniciarArrasto,
  teclarEvento,
}: GradeHorariosProps) {
  const idiomaG = useLanguage();
  // keyboard cursor: a 30-minute slot (column day + slot)
  const nFaixas = (horaFim - horaInicio) * 2;
  const indiceHoje = dias.findIndex((d) => mesmoDia(d, hoje));
  // n: how many 30-minute slots the cursor covers (Shift+↑↓, with `onTimeSelect`)
  const [cursor, setCursor] = useState(() => ({
    d: Math.max(0, indiceHoje),
    f: Math.min(nFaixas - 1, Math.max(0, (agora.getHours() - horaInicio) * 2)),
    n: 1,
  }));
  const cursorEl = useRef<HTMLDivElement>(null);
  const focarCursor = useRef(false);
  const dc = Math.min(cursor.d, dias.length - 1);
  useEffect(() => {
    if (!focarCursor.current) return;
    focarCursor.current = false;
    cursorEl.current?.focus();
  });
  const dataDoCursor = (faixas = 0) => {
    const dia = dias[dc];
    const min = horaInicio * 60 + (cursor.f + faixas) * 30;
    return new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), Math.floor(min / 60), min % 60);
  };
  const eventosNoCursor = () => {
    const ini = horaInicio * 60 + cursor.f * 30;
    return posicionar(mapa.get(chave(dias[dc])) ?? [], dias[dc]).filter((it) => it.ini < ini + 30 && it.end > ini);
  };
  const teclar = (e: KeyboardEvent<HTMLDivElement>) => {
    let { f, n } = cursor;
    let nd = dc;
    if (e.shiftKey && aoSelecionarHorario && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      n = e.key === 'ArrowDown' ? Math.min(nFaixas - f, n + 1) : Math.max(1, n - 1);
    } else if (e.key === 'ArrowUp') f = Math.max(0, f - 1);
    else if (e.key === 'ArrowDown') f = Math.min(nFaixas - 1, f + 1);
    else if (e.key === 'Home') f = 0;
    else if (e.key === 'End') f = nFaixas - 1;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      nd = dc + (e.key === 'ArrowLeft' ? -1 : 1);
      // left through the edge: neighboring week (or day), with the cursor at the other end
      if (nd < 0 || nd >= dias.length) {
        aoNavegar(nd < 0 ? -1 : 1);
        nd = nd < 0 ? dias.length - 1 : 0;
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const noHorario = eventosNoCursor();
      if (aoSelecionarHorario) aoSelecionarHorario({ start: dataDoCursor(), end: dataDoCursor(cursor.n) });
      else if (aoClicarHorario) aoClicarHorario(dataDoCursor());
      else if (noHorario.length) aoClicarEvento?.(noHorario[0].ev);
      return;
    } else return;
    e.preventDefault();
    focarCursor.current = true;
    // moving the cursor goes back to half an hour; Shift+↑↓ only change the size
    setCursor({ d: nd, f, n: e.shiftKey ? n : 1 });
  };
  const cursorTexto = (() => {
    const dt = dataDoCursor();
    const n = eventosNoCursor();
    const ate = cursor.n > 1 ? interpolate(TXT.ate, { hora: HORA.format(dataDoCursor(cursor.n)) }) : '';
    return `${DIA_LONGO.format(dt)}, ${HORA.format(dt)}${ate}${n.length ? `, ${n.map((it) => it.ev.title).join(', ')}` : TXT.livre}`;
  })();
  const horas = Array.from({ length: horaFim - horaInicio }, (_, i) => horaInicio + i);
  const minIni = horaInicio * 60;
  const minFim = horaFim * 60;
  const total = minFim - minIni;
  const pct = (min: number) => `${((Math.min(Math.max(min, minIni), minFim) - minIni) / total) * 100}%`;
  const diaInteiro = dias.map((d) => (mapa.get(chave(d)) ?? []).filter((e) => e.allDay));
  const diasRascunho = rascunho ? new Set(porDia([rascunho]).keys()) : null;
  const temDiaInteiro = diaInteiro.some((l) => l.length > 0) || !!rascunho?.allDay;
  const evArrastado = arrasto ? { ...arrasto.ev, start: arrasto.new.start, end: arrasto.new.end } : null;
  const diasArrastado = evArrastado ? new Set(porDia([evArrastado]).keys()) : null;
  const alvoInteiro = evArrastado?.allDay ? diasArrastado : null;
  const agoraMin = agora.getHours() * 60 + agora.getMinutes();
  const estilo = { '--cal-dias': dias.length } as CSSProperties;
  const idAjuda = `kl-cal-help-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const naHora = (dia: Date, min: number) => new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), 0, min);
  const clicarHorario = (e: MouseEvent<HTMLDivElement>, dia: Date) => {
    if (e.target !== e.currentTarget || selecionou.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const min = minIni + Math.floor((((e.clientY - r.top) / r.height) * total) / 30) * 30;
    if (aoSelecionarHorario) aoSelecionarHorario({ start: naHora(dia, min), end: naHora(dia, min + 30) });
    else aoClicarHorario?.(naHora(dia, min));
  };

  // dragging over empty slots: picks a range (mouse and pen; on touch, a tap picks the half hour)
  const [selecao, setSelecao] = useState<{ dia: Date; ini: number; end: number } | null>(null);
  const selecionou = useRef(false);
  const comecarSelecao = (e: PointerEventReact<HTMLDivElement>, dia: Date) => {
    if (!aoSelecionarHorario || e.target !== e.currentTarget || e.button !== 0 || e.pointerType === 'touch') return;
    e.preventDefault();
    const r = e.currentTarget.getBoundingClientRect();
    const minEm = (y: number) => minIni + Math.min(Math.max((y - r.top) / r.height, 0), 1) * total;
    const a = Math.floor(minEm(e.clientY) / PASSO_MIN) * PASSO_MIN;
    const y0 = e.clientY;
    let atual: { dia: Date; ini: number; end: number } | null = null;
    const mover = (p: PointerEvent) => {
      if (p.pointerId !== e.pointerId || (!atual && Math.abs(p.clientY - y0) < 4)) return;
      const b = minEm(p.clientY);
      const ini = b < a ? Math.floor(b / PASSO_MIN) * PASSO_MIN : a;
      const fim = b < a ? a + PASSO_MIN : Math.max(a + PASSO_MIN, Math.ceil(b / PASSO_MIN) * PASSO_MIN);
      if (atual && atual.ini === ini && atual.end === fim) return;
      atual = { dia, ini, end: fim };
      setSelecao(atual);
    };
    const soltar = (p: PointerEvent) => {
      if (p.pointerId !== e.pointerId) return;
      const s = atual;
      encerrar();
      if (!s) return;
      selecionou.current = true;
      window.setTimeout(() => (selecionou.current = false), 0);
      aoSelecionarHorario({ start: naHora(s.dia, s.ini), end: naHora(s.dia, s.end) });
    };
    const tecla = (k: globalThis.KeyboardEvent) => {
      if (k.key !== 'Escape' || !atual) return;
      k.preventDefault();
      // cancelled: the click that comes on release doesn't pick anything either
      selecionou.current = true;
      window.setTimeout(() => (selecionou.current = false), 0);
      encerrar();
    };
    const encerrar = () => {
      window.removeEventListener('pointermove', mover);
      window.removeEventListener('pointerup', soltar);
      window.removeEventListener('pointercancel', encerrar);
      window.removeEventListener('keydown', tecla, true);
      atual = null;
      setSelecao(null);
    };
    window.addEventListener('pointermove', mover);
    window.addEventListener('pointerup', soltar);
    window.addEventListener('pointercancel', encerrar);
    window.addEventListener('keydown', tecla, true);
  };
  const textoIntervalo = (dia: Date, ini: number, fim: number) => `${HORA.format(naHora(dia, ini))}–${HORA.format(naHora(dia, fim))}`;

  return (
    <div className={cx('kl-calendar-hours', dias.length === 1 && 'kl-calendar-hours--day', selecao && 'is-selecionando')} style={estilo} role="grid" aria-label={rotulo} aria-readonly="true">
      <div className="kl-calendar-hours-row kl-calendar-hours-head" role="row">
        <div className="kl-calendar-hours-corner" aria-hidden="true" />
        {dias.map((d) => (
          <div key={chave(d)} role="columnheader" className={cx('kl-calendar-hours-day', mesmoDia(d, hoje) && 'is-hoje')}>
            <button type="button" className="kl-calendar-hours-day-btn" onClick={() => aoClicarDia?.(d)} aria-label={DIA_LONGO.format(d)} aria-current={mesmoDia(d, hoje) ? 'date' : undefined}>
              <span className="kl-calendar-hours-day-name">{CURTOS_DIA[d.getDay()]}</span>
              <span className="kl-calendar-hours-day-num">{d.getDate()}</span>
            </button>
          </div>
        ))}
      </div>
      {temDiaInteiro && (
        <div className="kl-calendar-hours-row kl-calendar-hours-whole" role="row">
          <div className="kl-calendar-hours-corner kl-calendar-hours-label">{TXT.diaInteiro}</div>
          {dias.map((d, i) => (
            <div key={chave(d)} role="gridcell" data-day={chave(d)} className={cx('kl-calendar-hours-whole-cell', alvoInteiro?.has(chave(d)) && 'is-alvo')}>
              {diaInteiro[i].map((ev) => chip(ev, false, d, true))}
              {rascunho?.allDay && diasRascunho?.has(chave(d)) && chipRascunho(rascunho)}
            </div>
          ))}
        </div>
      )}
      <span id={idAjuda} className="kl-sr">
        {TXT.ajudaHorario}
        {aoSelecionarHorario ? TXT.ajudaTamanho : ''}
        {TXT.ajudaEnter}
      </span>
      <div className="kl-calendar-hours-row kl-calendar-hours-body" role="row">
        <div className="kl-calendar-hours-scale" aria-hidden="true">
          {horas.map((h) => (
            <span key={h} className="kl-calendar-hours-brand">
              {String(h).padStart(2, '0')}:00
            </span>
          ))}
        </div>
        {dias.map((d, i) => {
          const itens = posicionar(mapa.get(chave(d)) ?? [], d).filter((it) => it.end > minIni && it.ini < minFim);
          const eHoje = mesmoDia(d, hoje) && mesmoDia(d, agora);
          return (
            <div
              key={chave(d)}
              role="gridcell"
              data-col={chave(d)}
              aria-label={`${DIA_LONGO.format(d)}${itens.length ? `, ${pluralize(idiomaG, itens.length, TXT.eventos)}` : ''}`}
              className={cx('kl-calendar-hours-col', mesmoDia(d, hoje) && 'is-hoje', (aoClicarHorario || aoSelecionarHorario) && 'is-clicavel')}
              onClick={(e) => clicarHorario(e, d)}
              onPointerDown={(e) => comecarSelecao(e, d)}
            >
              {itens.map((it) => {
                const movel = podeMover(it.ev);
                // the resize handle only shows on the day the event ends
                const terminaAqui = !it.ev.end || it.ev.end <= somaDias(d, 1);
                return (
                  <button
                    key={it.ev.id}
                    type="button"
                    data-ev={it.ev.id}
                    className={cx(
                      'kl-calendar-block',
                      `kl-calendar-event--${it.ev.color ?? 'primary'}`,
                      it.end - it.ini < 45 && 'is-curto',
                      dias.length > 1 && it.cols >= 3 && 'is-estreito',
                      movel && 'is-movel',
                      arrasto?.ev.id === it.ev.id && 'is-origem',
                    )}
                    style={{
                      top: pct(it.ini),
                      height: `calc(${pct(it.end)} - ${pct(it.ini)} - 0.125rem)`,
                      left: `calc(${(it.col / it.cols) * 100}% + 0.125rem)`,
                      width: `calc(${100 / it.cols}% - 0.25rem)`,
                    }}
                    onClick={() => aoClicarEvento?.(it.ev)}
                    onPointerDown={movel ? (e) => iniciarArrasto(e, it.ev, 'time', d) : undefined}
                    onKeyDown={(e) => teclarEvento(e, it.ev, true)}
                    aria-keyshortcuts={movel ? ATALHOS_HORA : undefined}
                    title={`${it.ev.title} · ${textoHora(it.ev)}${it.ev.recurrence ? ' · repete' : ''}`}
                  >
                    <span className="kl-calendar-block-title">
                      {it.ev.title}
                      {it.ev.recurrence && <SeRepete />}
                    </span>
                    <span className="kl-calendar-block-time">{textoHora(it.ev)}</span>
                    {movel && terminaAqui && (
                      <span className="kl-calendar-block-handle" aria-hidden="true" onPointerDown={(e) => iniciarArrasto(e, it.ev, 'resize', d)} />
                    )}
                  </button>
                );
              })}
              {evArrastado &&
                !evArrastado.allDay &&
                posicionar([evArrastado], d)
                  .filter((it) => diasArrastado?.has(chave(d)) && it.end > minIni && it.ini < minFim)
                  .map((it) => (
                    <div
                      key="fantasma"
                      className={cx('kl-calendar-block', 'is-fantasma', `kl-calendar-event--${it.ev.color ?? 'primary'}`, it.end - it.ini < 45 && 'is-curto')}
                      style={{ top: pct(it.ini), height: `calc(${pct(it.end)} - ${pct(it.ini)} - 0.125rem)` }}
                      aria-hidden="true"
                    >
                      <span className="kl-calendar-block-title">{it.ev.title}</span>
                      <span className="kl-calendar-block-time">{textoHora(it.ev)}</span>
                    </div>
                  ))}
              {selecao && mesmoDia(selecao.dia, d) && (
                <div
                  className={cx('kl-calendar-block', 'is-fantasma', 'is-selecao', selecao.end - selecao.ini < 45 && 'is-curto')}
                  style={{ top: pct(selecao.ini), height: `calc(${pct(selecao.end)} - ${pct(selecao.ini)} - 0.125rem)` }}
                  aria-hidden="true"
                >
                  <span className="kl-calendar-block-time">{textoIntervalo(d, selecao.ini, selecao.end)}</span>
                </div>
              )}
              {rascunho &&
                !rascunho.allDay &&
                diasRascunho?.has(chave(d)) &&
                posicionar([rascunho], d)
                  .filter((it) => it.end > minIni && it.ini < minFim)
                  .map((it) => (
                    <div
                      key="rascunho"
                      className={cx('kl-calendar-block', 'is-fantasma', 'is-rascunho', `kl-calendar-event--${it.ev.color ?? 'primary'}`, it.end - it.ini < 45 && 'is-curto')}
                      style={{ top: pct(it.ini), height: `calc(${pct(it.end)} - ${pct(it.ini)} - 0.125rem)` }}
                      aria-hidden="true"
                    >
                      <span className="kl-calendar-block-title">{it.ev.title}</span>
                      <span className="kl-calendar-block-time">{textoHora(it.ev)}</span>
                    </div>
                  ))}
              {i === dc && (
                <div
                  ref={cursorEl}
                  className="kl-calendar-cursor"
                  style={{ top: pct(minIni + cursor.f * 30), height: `calc(${pct(minIni + (cursor.f + cursor.n) * 30)} - ${pct(minIni + cursor.f * 30)})` }}
                  tabIndex={0}
                  role="gridcell"
                  aria-label={cursorTexto}
                  aria-describedby={idAjuda}
                  onKeyDown={teclar}
                />
              )}
              {eHoje && agoraMin >= minIni && agoraMin <= minFim && (
                <div className="kl-calendar-now" style={{ top: pct(agoraMin) }} role="img" aria-label={interpolate(TXT.agora, { hora: HORA.format(agora) })} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
