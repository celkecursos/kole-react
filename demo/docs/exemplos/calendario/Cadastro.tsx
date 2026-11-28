import { useMemo, useRef, useState } from 'react';
import {
  Button,
  Calendar,
  DateField,
  TimeField,
  CheckboxField,
  SelectField,
  TextField,
  Form,
  FormSection,
  expandRecurrence,
  type EventColor,
  type CalendarEvent,
  type CalendarPeriod,
  type CalendarDraft,
  type RecurrenceRule,
} from '../../../../src';

/* ---------- event form ---------- */

export type Repete = 'nao' | 'daily' | 'uteis' | 'weekly' | 'monthly' | 'yearly';

export interface DadosEvento {
  titulo: string;
  categoria: string;
  diaInteiro: boolean;
  /** `yyyy-mm-dd` (the `DateField` value). */
  data: string;
  /** `HH:mm` (the `TimeField` value). */
  start: string;
  fim: string;
  repete: Repete;
}

/** The category sets the event's color. */
export const CATEGORIAS: { value: string; label: string; cor: EventColor }[] = [
  { value: 'Reunião', label: 'Reunião', cor: 'primary' },
  { value: 'Visita', label: 'Visita', cor: 'chart-4' },
  { value: 'Entrega', label: 'Entrega', cor: 'success' },
  { value: 'Ligação', label: 'Ligação', cor: 'info' },
  { value: 'Financeiro', label: 'Financeiro', cor: 'danger' },
  { value: 'Marketing', label: 'Marketing', cor: 'chart-2' },
];
const corDa = (categoria: string): EventColor => CATEGORIAS.find((c) => c.value === categoria)?.cor ?? 'primary';

const p2 = (n: number) => String(n).padStart(2, '0');
const isoData = (d: Date) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const hhmm = (d: Date) => `${p2(d.getHours())}:${p2(d.getMinutes())}`;
const NOME_DIA = ['aos domingos', 'às segundas', 'às terças', 'às quartas', 'às quintas', 'às sextas', 'aos sábados'];
const DIA_MES = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' });

/** Form filled from a time slot (or from an existing event). */
export function dadosDe(inicio: Date, fim?: Date, extra: Partial<DadosEvento> = {}): DadosEvento {
  const f = fim ?? new Date(inicio.getTime() + 3600000);
  return { titulo: '', categoria: 'Reunião', diaInteiro: false, data: isoData(inicio), start: hhmm(inicio), fim: hhmm(f), repete: 'nao', ...extra };
}

/** Form dates; `null` if the date or times don't add up (end before start). */
export function datasDe(d: DadosEvento): { start: Date; end?: Date } | null {
  const [a, m, dia] = d.data.split('-').map(Number);
  if (!a || !m || !dia) return null;
  if (d.diaInteiro) return { start: new Date(a, m - 1, dia) };
  const [hi, mi] = d.start.split(':').map(Number);
  const [hf, mf] = d.fim.split(':').map(Number);
  const start = new Date(a, m - 1, dia, hi, mi);
  const fim = new Date(a, m - 1, dia, hf, mf);
  return Number.isNaN(start.getTime()) || Number.isNaN(fim.getTime()) || fim <= start ? null : { start, end: fim };
}

export function regraDe(repete: Repete): RecurrenceRule | null {
  if (repete === 'nao') return null;
  if (repete === 'uteis') return { frequency: 'weekly', weekdays: [1, 2, 3, 4, 5] };
  return { frequency: repete };
}

export function repeteDe(regra: RecurrenceRule): Repete {
  if (regra.frequency === 'weekly' && regra.weekdays?.join() === '1,2,3,4,5') return 'uteis';
  return regra.frequency;
}

/** The dashed draft on the calendar while the form is open. */
export function rascunhoDe(d: DadosEvento | null): CalendarDraft | null {
  const datas = d && datasDe(d);
  return datas ? { ...datas, title: d.titulo, color: corDa(d.categoria), allDay: d.diaInteiro } : null;
}

export interface DialogoEventoProps {
  dados: DadosEvento | null;
  aoMudar: (d: DadosEvento) => void;
  aoSalvar: (d: DadosEvento) => void;
  aoFechar: () => void;
  /** Editing: shows Delete. */
  editando?: boolean;
  /** Editing an occurrence of a series: Delete offers just this day or the whole series. */
  daSerie?: boolean;
  aoExcluir?: (tudo: boolean) => void;
}

/** Creating and editing an event in a `Form` inside a dialog. */
export function DialogoEvento({ dados, aoMudar, aoSalvar, aoFechar, editando, daSerie, aoExcluir }: DialogoEventoProps) {
  const [tentou, setTentou] = useState(false);
  if (!dados) return null;
  const mudar = (parcial: Partial<DadosEvento>) => aoMudar({ ...dados, ...parcial });
  const horarioRuim = !dados.diaInteiro && !datasDe(dados);
  const dia = datasDe({ ...dados, diaInteiro: true })?.start;
  const opcoesRepete: { value: Repete; label: string }[] = [
    { value: 'nao', label: 'Não repete' },
    { value: 'daily', label: 'Todo dia' },
    { value: 'uteis', label: 'Dias úteis (segunda a sexta)' },
    { value: 'weekly', label: dia ? `Toda semana, ${NOME_DIA[dia.getDay()]}` : 'Toda semana' },
    { value: 'monthly', label: dia ? `Todo mês, no dia ${dia.getDate()}` : 'Todo mês' },
    { value: 'yearly', label: dia ? `Todo ano, em ${DIA_MES.format(dia)}` : 'Todo ano' },
  ];
  const salvar = () => {
    setTentou(true);
    if (!dados.titulo.trim() || !datasDe(dados)) return;
    setTentou(false);
    aoSalvar(dados);
  };
  const fechar = () => {
    setTentou(false);
    aoFechar();
  };

  return (
    <Form
      layout="modal"
      entity="evento"
      mode={editando ? 'edit' : 'create'}
      icon="calendar"
      size="medium"
      open
      onCancel={fechar}
      onSave={salvar}
      actions={
        editando &&
        aoExcluir && (
          <>
            {daSerie && <Button label="Excluir só este dia" severity="danger" appearance="text" onClick={() => aoExcluir(false)} />}
            <Button label={daSerie ? 'Excluir a série' : 'Excluir'} icon="trash-2" severity="danger" appearance="text" onClick={() => aoExcluir(true)} />
          </>
        )
      }
    >
      <FormSection legend="Evento" icon="calendar" columns={3}>
        <TextField
          className="kl-col-full"
          label="Título"
          required
          autoFocus
          value={dados.titulo}
          onChange={(titulo) => mudar({ titulo })}
          error={tentou && !dados.titulo.trim() ? 'Informe o título.' : undefined}
        />
        <SelectField label="Categoria" options={CATEGORIAS} value={dados.categoria} onChange={(categoria) => mudar({ categoria: categoria ?? 'Reunião' })} />
        <SelectField
          className="kl-col-2"
          label="Repete"
          options={opcoesRepete}
          value={dados.repete}
          onChange={(repete) => mudar({ repete: repete ?? 'nao' })}
          tooltip={daSerie ? 'As mudanças valem para toda a série.' : undefined}
        />
        <CheckboxField className="kl-col-full" appearance="switch" label="Dia inteiro" value={dados.diaInteiro} onChange={(diaInteiro) => mudar({ diaInteiro })} />
        <DateField label={dados.repete === 'nao' ? 'Data' : 'Começa em'} required value={dados.data} onChange={(data) => mudar({ data })} />
        {!dados.diaInteiro && (
          <>
            <TimeField label="Início" value={dados.start} onChange={(start) => mudar({ start: start })} />
            <TimeField label="Fim" value={dados.fim} onChange={(fim) => mudar({ fim })} error={horarioRuim ? 'O fim vem depois do início.' : undefined} />
          </>
        )}
      </FormSection>
    </Form>
  );
}

/* ---------- schedule: standalone events + series, stored by the app ---------- */

export interface Serie {
  base: CalendarEvent;
  regra: RecurrenceRule;
  excecoes: Date[];
}

/** What's open in the dialog: a new event, a standalone one or a series (and the day of the clicked occurrence). */
type Edicao = { tipo: 'create' } | { tipo: 'avulso'; id: CalendarEvent['id'] } | { tipo: 'serie'; id: CalendarEvent['id']; dia: Date };

/** Schedule state and the dialog's actions; the demo uses the same hook. */
export function useAgenda(inicial: { avulsos?: CalendarEvent[]; series?: Serie[] } = {}) {
  const [avulsos, setAvulsos] = useState<CalendarEvent[]>(inicial.avulsos ?? []);
  const [series, setSeries] = useState<Serie[]>(inicial.series ?? []);
  const [periodo, setPeriodo] = useState<CalendarPeriod | null>(null);
  const [dados, setDados] = useState<DadosEvento | null>(null);
  const [edicao, setEdicao] = useState<Edicao>({ tipo: 'create' });
  const proximo = useRef(1);
  const novoId = () => `novo-${proximo.current++}`;

  const eventos = useMemo(() => {
    if (!periodo) return avulsos;
    return [...series.flatMap((s) => expandRecurrence(s.base, { ...s.regra, exceptions: s.excecoes }, periodo)), ...avulsos];
  }, [avulsos, series, periodo]);

  const novo = (inicio: Date, fim?: Date, diaInteiro = false) => {
    setEdicao({ tipo: 'create' });
    setDados(dadosDe(inicio, fim, { diaInteiro }));
  };
  const abrir = (ev: CalendarEvent) => {
    const s = ev.series != null ? series.find((x) => x.base.id === ev.series) : undefined;
    const base = s?.base ?? ev;
    setEdicao(s ? { tipo: 'serie', id: s.base.id, dia: ev.start } : { tipo: 'avulso', id: ev.id });
    setDados(
      dadosDe(base.start, base.end, { titulo: base.title, categoria: base.category ?? 'Reunião', diaInteiro: !!base.allDay, repete: s ? repeteDe(s.regra) : 'nao' }),
    );
  };
  const fechar = () => setDados(null);

  const salvar = (d: DadosEvento) => {
    const datas = datasDe(d)!;
    const regra = regraDe(d.repete);
    const id = edicao.tipo === 'create' ? novoId() : edicao.id;
    const ev: CalendarEvent = { id, title: d.titulo.trim(), category: d.categoria, color: corDa(d.categoria), allDay: d.diaInteiro, ...datas };
    // takes the event out of where it was and puts it back (standalone or series, per "Repeats")
    const excecoes = edicao.tipo === 'serie' ? (series.find((s) => s.base.id === id)?.excecoes ?? []) : [];
    setAvulsos((l) => [...l.filter((e) => e.id !== id), ...(regra ? [] : [ev])]);
    setSeries((l) => [...l.filter((s) => s.base.id !== id), ...(regra ? [{ base: ev, regra, excecoes }] : [])]);
    setDados(null);
  };
  const excluir = (tudo: boolean) => {
    if (edicao.tipo === 'avulso') setAvulsos((l) => l.filter((e) => e.id !== edicao.id));
    if (edicao.tipo === 'serie') {
      const { id, dia } = edicao;
      setSeries((l) => (tudo ? l.filter((s) => s.base.id !== id) : l.map((s) => (s.base.id === id ? { ...s, excecoes: [...s.excecoes, dia] } : s))));
    }
    setDados(null);
  };

  return {
    eventos,
    avulsos,
    series,
    periodo,
    setPeriodo,
    setAvulsos,
    setSeries,
    novo,
    abrir,
    /** `DialogoEvento` props. */
    dialogo: {
      dados,
      aoMudar: setDados,
      aoSalvar: salvar,
      aoFechar: fechar,
      editando: edicao.tipo !== 'create',
      daSerie: edicao.tipo === 'serie',
      aoExcluir: excluir,
    } satisfies DialogoEventoProps,
    /** The dashed draft only shows when creating. */
    rascunho: edicao.tipo === 'create' ? rascunhoDe(dados) : null,
  };
}

export default function Exemplo() {
  const agenda = useAgenda();
  return (
    <>
      <Calendar
        label="Agenda"
        events={agenda.eventos}
        defaultView="week"
        onPeriodChange={agenda.setPeriodo}
        // dragging over empty slots picks the range; a click, the half hour
        onTimeSelect={({ start: inicio, end: fim }) => agenda.novo(inicio, fim)}
        onDayClick={(dia) => agenda.novo(new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), 9))}
        onEventClick={agenda.abrir}
        draft={agenda.rascunho}
      />
      <DialogoEvento {...agenda.dialogo} />
    </>
  );
}
