import { useMemo, useState } from 'react';
import {
  Button,
  PageHeader,
  Calendar,
  Card,
  Details,
  Dialog,
  MiniCalendar,
  expandRecurrence,
  useToast,
  type CalendarEvent,
  type EventChange,
  type CalendarPeriod,
  type RecurrenceRule,
} from '../../../src';
import { EventDialog, useSchedule } from '../../docs/exemplos/calendario/Cadastro';
import { Bloco } from '../Bloco';
import { useT, type TradutorDemo } from '../../i18n/useT';
import { dataNoIdioma } from '../../i18n/formatos';

/*
 * Fictitious sales schedule, built from the current month (the visual test freezes
 * the clock, so the calendar always comes out the same).
 */
function agendaDoMes(base: Date, tc: TradutorDemo['tc']): CalendarEvent[] {
  const a = base.getFullYear();
  const m = base.getMonth();
  const em = (dia: number, h = 0, min = 0) => new Date(a, m, dia, h, min);
  return [
    { id: 1, title: tc('Inventário do estoque'), start: em(2), end: em(3, 23, 59), allDay: true, color: 'warning', category: tc('Estoque') },
    { id: 2, title: tc('Entrega · Mercado Bom Preço'), start: em(4, 9), end: em(4, 11), color: 'success', category: tc('Entrega') },
    { id: 3, title: tc('Visita · Padaria Pão Dourado'), start: em(6, 14, 30), end: em(6, 15, 30), color: 'chart-4', category: tc('Visita') },
    { id: 4, title: tc('Reunião de vendas'), start: em(9, 8, 30), end: em(9, 9, 30), color: 'primary', category: tc('Reunião') },
    { id: 5, title: tc('Entrega · Farmácia Vida Plena'), start: em(9, 10), end: em(9, 12), color: 'success', category: tc('Entrega') },
    { id: 6, title: tc('Visita · Construtora Alicerce'), start: em(9, 14), color: 'chart-4', category: tc('Visita') },
    { id: 7, title: tc('Ligação · Loja Casa & Cia'), start: em(9, 16), color: 'info', category: tc('Ligação') },
    { id: 8, title: tc('Fechamento do caixa'), start: em(9, 18), color: 'accent', category: tc('Financeiro') },
    { id: 9, title: tc('Promoção de Pix'), start: em(12), end: em(18, 23, 59), allDay: true, color: 'chart-2', category: tc('Marketing') },
    { id: 10, title: tc('Entrega · Restaurante Sabor Caseiro'), start: em(15, 9), color: 'success', category: tc('Entrega') },
    { id: 11, title: tc('Prazo · boletos do mês'), start: em(20), allDay: true, color: 'danger', category: tc('Financeiro') },
    { id: 12, title: tc('Treinamento da equipe'), start: em(22, 13), end: em(22, 17), color: 'primary', category: tc('Reunião') },
    { id: 13, title: tc('Visita · Clínica Bem-Estar'), start: em(25, 10), color: 'chart-4', category: tc('Visita') },
    { id: 14, title: tc('Entrega · Distribuidora Litoral'), start: em(27, 8), end: em(27, 10), color: 'success', category: tc('Entrega') },
    { id: 15, title: tc('Reunião de resultados'), start: em(28, 15), end: em(28, 16, 30), color: 'primary', category: tc('Reunião') },
  ];
}

/** Schedule around today, with overlapping events, for the week and day views. */
function agendaDaSemana(hoje: Date, tc: TradutorDemo['tc']): CalendarEvent[] {
  const em = (dias: number, h = 0, min = 0) => new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + dias, h, min);
  return [
    { id: 's1', title: tc('Promoção de Pix'), start: em(-1), end: em(2, 23, 59), allDay: true, color: 'chart-2', category: tc('Marketing') },
    { id: 's2', title: tc('Reunião de vendas'), start: em(0, 8, 30), end: em(0, 9, 30), color: 'primary', category: tc('Reunião') },
    { id: 's3', title: tc('Visita · Loja Casa & Cia'), start: em(0, 9), end: em(0, 11), color: 'chart-4', category: tc('Visita') },
    { id: 's4', title: tc('Ligação · Clínica Bem-Estar'), start: em(0, 9, 15), end: em(0, 9, 45), color: 'info', category: tc('Ligação') },
    { id: 's5', title: tc('Entrega · Mercado Bom Preço'), start: em(0, 14), end: em(0, 16), color: 'success', category: tc('Entrega') },
    { id: 's6', title: tc('Fechamento do caixa'), start: em(0, 18), end: em(0, 18, 30), color: 'accent', category: tc('Financeiro') },
    { id: 's7', title: tc('Entrega · Farmácia Vida Plena'), start: em(-1, 10), end: em(-1, 12), color: 'success', category: tc('Entrega') },
    { id: 's8', title: tc('Treinamento da equipe'), start: em(1, 13), end: em(1, 17), color: 'primary', category: tc('Reunião') },
    { id: 's9', title: tc('Visita · Padaria Pão Dourado'), start: em(1, 14), end: em(1, 15), color: 'chart-4', category: tc('Visita') },
    { id: 's10', title: tc('Prazo · boletos'), start: em(2), allDay: true, color: 'danger', category: tc('Financeiro') },
    { id: 's11', title: tc('Café com fornecedor'), start: em(-2, 8), end: em(-2, 9), color: 'chart-6', category: tc('Reunião') },
    { id: 's12', title: tc('Entrega · Distribuidora Litoral'), start: em(3, 7, 30), end: em(3, 9), color: 'success', category: tc('Entrega') },
  ];
}

/** Series of the editable schedule: the app stores the rule and computes the occurrences of the visible period. */
function seriesDaAgenda(hoje: Date, tc: TradutorDemo['tc']): { base: CalendarEvent; rule: RecurrenceRule }[] {
  const em = (dias: number, h = 0, min = 0) => new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + dias, h, min);
  return [
    {
      base: { id: 'abertura', title: tc('Abertura do caixa'), start: em(-30, 7, 30), end: em(-30, 8), color: 'accent', category: tc('Financeiro') },
      rule: { frequency: 'weekly', weekdays: [1, 2, 3, 4, 5] },
    },
    {
      base: { id: 'vendas', title: tc('Reunião de vendas'), start: em(-28, 9), end: em(-28, 10), color: 'primary', category: tc('Reunião') },
      rule: { frequency: 'weekly', weekdays: [hoje.getDay()] },
    },
    {
      base: { id: 'aluguel', title: tc('Aluguel da loja'), start: new Date(hoje.getFullYear(), hoje.getMonth() - 2, 5), allDay: true, color: 'danger', category: tc('Financeiro') },
      rule: { frequency: 'monthly' },
    },
  ];
}

/** Standalone events of the editable schedule. */
function avulsosDaAgenda(hoje: Date, tc: TradutorDemo['tc']): CalendarEvent[] {
  const em = (dias: number, h = 0, min = 0) => new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + dias, h, min);
  return [
    { id: 'a1', title: tc('Visita · Loja Casa & Cia'), start: em(0, 13), end: em(0, 14, 30), color: 'chart-4', category: tc('Visita') },
    { id: 'a2', title: tc('Entrega · Mercado Bom Preço'), start: em(1, 10), end: em(1, 12), color: 'success', category: tc('Entrega') },
    { id: 'a3', title: tc('Ligação · Clínica Bem-Estar'), start: em(2, 15), end: em(2, 15, 30), color: 'info', category: tc('Ligação') },
    { id: 'a4', title: tc('Feira do setor'), start: em(-1), end: em(0, 23, 59), allDay: true, color: 'chart-2', category: tc('Marketing') },
    { id: 'a5', title: tc('Inventário'), start: em(2, 8), end: em(2, 11), color: 'warning', category: tc('Estoque'), fixed: true },
  ];
}

/**
 * Editable schedule: dragging and resizing change the events (in a series, only the dragged occurrence);
 * clicking or dragging on an empty slot opens the form, and clicking an event opens editing.
 * The state and the dialog are those of the documentation's "Cadastro" example.
 */
function AgendaEditavel() {
  const { t, tc } = useT();
  const toast = useToast();
  const hoje = useMemo(() => new Date(), []);
  const agenda = useSchedule({ standalone: avulsosDaAgenda(hoje, tc), series: seriesDaAgenda(hoje, tc).map((s) => ({ ...s, exceptions: [] })) });
  const { standalone: avulsos, series, period: periodo, setStandalone: setAvulsos, setSeries } = agenda;
  const [dia, setDia] = useState(hoje);
  const [mesMini, setMesMini] = useState(hoje);

  // mini calendar dots: days with a visit, delivery, call or meeting in the month it shows
  const marcados = useMemo(() => {
    const ini = new Date(mesMini.getFullYear(), mesMini.getMonth() - 1, 20);
    const fim = new Date(mesMini.getFullYear(), mesMini.getMonth() + 1, 15);
    const todos = [...series.flatMap((s) => expandRecurrence(s.base, { ...s.rule, exceptions: s.exceptions }, { start: ini, end: fim })), ...avulsos];
    return todos.filter((e) => e.category !== 'Financeiro').map((e) => e.start);
  }, [avulsos, series, mesMini]);

  // the chosen day follows the large calendar (arrows, Today, view change)
  const mudarPeriodo = (p: CalendarPeriod) => {
    agenda.setPeriod(p);
    const meio = new Date((p.start.getTime() + p.end.getTime()) / 2);
    const [ini, fim] = p.view === 'month' || p.view === 'list' ? [new Date(meio.getFullYear(), meio.getMonth(), 1), new Date(meio.getFullYear(), meio.getMonth() + 1, 1)] : [p.start, p.end];
    setDia((d) => (d >= ini && d < fim ? d : ini));
  };

  const alterar = (ev: CalendarEvent, m: EventChange) => {
    const novo = { start: m.start, end: m.end };
    if (ev.series != null) {
      // occurrence of a series: the series skips that day and the occurrence becomes a standalone event
      setSeries((l) => l.map((s) => (s.base.id === ev.series ? { ...s, exceptions: [...s.exceptions, ev.start] } : s)));
      setAvulsos((l) => [...l, { ...ev, ...novo, id: `${ev.id}-avulso`, series: undefined, recurrence: false }]);
      toast.info(t('paginas.calendario.textos.soEstaOcorrencia'), t('paginas.calendario.textos.tituloMudouSoNeste', { titulo: ev.title }));
      return;
    }
    setAvulsos((l) => l.map((e) => (e.id === ev.id ? { ...e, ...novo } : e)));
  };

  return (
    <div className="demo-agenda">
      <Card className="demo-agenda-lado">
        <MiniCalendar value={dia} onSelect={setDia} onMonthChange={setMesMini} checked={marcados} featured={periodo?.view === 'month' ? null : periodo} />
      </Card>
      <Calendar
        label={t('paginas.calendario.textos.agendaEditavel')}
        events={agenda.events}
        defaultView="week"
        date={dia}
        onPeriodChange={mudarPeriodo}
        onEventChange={alterar}
        onTimeSelect={({ start: inicio, end: fim }) => agenda.create(inicio, fim)}
        onDayClick={(d) => agenda.create(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 9))}
        onEventClick={agenda.open}
        draft={agenda.draft}
      />
      <EventDialog {...agenda.dialog} />
    </div>
  );
}

const DATA = dataNoIdioma({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const HORA = dataNoIdioma({ hour: '2-digit', minute: '2-digit' });

export function PaginaCalendario() {
  const { t, tc } = useT();
  const toast = useToast();
  const [segunda, setSegunda] = useState(false);
  const [periodo, setPeriodo] = useState<CalendarPeriod | null>(null);
  const [aberto, setAberto] = useState<CalendarEvent | null>(null);
  // the "app" builds the schedule of the visible month (a real system would fetch it from the API)
  const semana = useMemo(() => agendaDaSemana(new Date(), tc), [tc]);
  const eventos = useMemo(() => {
    if (!periodo) return [];
    const meio = new Date((periodo.start.getTime() + periodo.end.getTime()) / 2);
    return agendaDoMes(meio, tc);
  }, [periodo, tc]);

  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.calendario.titulo')} icon="calendar" breadcrumb>{t('paginas.calendario.textos.visaoMesSemanaDia')}</PageHeader>

      <Bloco titulo={t('paginas.calendario.secoes.agendaDeVendas')} descricao={t('paginas.calendario.textos.cliqueNumDiaPara')}>
        <div className="demo-linha">
          <Button
            label={t('paginas.calendario.textos.semanaComecaNaSegunda')}
            severity="secondary"
            appearance="outline"
            size="small"
            pressed={segunda}
            onClick={() => setSegunda((s) => !s)}
          />
        </div>
        <Calendar
          label={t('paginas.calendario.textos.agendaDeVendas')}
          events={eventos}
          weekStart={segunda ? 1 : 0}
          onPeriodChange={setPeriodo}
          onDayClick={(d) => toast.info(t('paginas.calendario.textos.novoEvento'), t('paginas.calendario.textos.criarEventoEmValor', { valor: DATA.format(d) }))}
          onEventClick={setAberto}
        />
      </Bloco>

      <Bloco
        titulo={t('paginas.calendario.secoes.semanaEDia')}
        descricao={t('paginas.calendario.textos.faixaDeHorariosDas')}
      >
        <Calendar
          label={t('paginas.calendario.textos.agendaDaSemana')}
          events={semana}
          defaultView="week"
          weekStart={segunda ? 1 : 0}
          onDayClick={(d) => toast.info(t('paginas.calendario.textos.dia'), DATA.format(d))}
          onTimeClick={(d) => toast.info(t('paginas.calendario.textos.novoEvento'), t('paginas.calendario.textos.criarEventoEmValor2', { valor: DATA.format(d), valor2: HORA.format(d) }))}
          onEventClick={setAberto}
        />
      </Bloco>

      <Bloco
        titulo={t('paginas.calendario.secoes.cadastrarArrastarERepetir')}
        descricao={t('paginas.calendario.textos.cliqueNumHorarioVazio')}
      >
        <AgendaEditavel />
      </Bloco>

      <Bloco titulo={t('paginas.calendario.secoes.visaoLista')} descricao={t('paginas.calendario.textos.eventosDoMesAgrupados')}>
        <Calendar label={t('paginas.calendario.textos.agendaEmLista')} events={eventos} defaultView="list" onEventClick={setAberto} />
      </Bloco>

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.calendario.secoes.carregando')}>
          <Calendar events={[]} loading views={['month']} />
        </Bloco>
        <Bloco titulo={t('paginas.calendario.secoes.semEventosLista')}>
          <Calendar events={[]} defaultView="list" emptyText={t('paginas.calendario.textos.nenhumaEntregaAgendadaNeste')} />
        </Bloco>
      </div>

      <Dialog open={!!aberto} onClose={() => setAberto(null)} title={tc(aberto?.title) ?? ''} icon="calendar" size="small">
        {aberto && (
          <div className="demo-pilha">
            <Details label={t('paginas.calendario.textos.data')} value={DATA.format(aberto.start)} />
            <Details label={t('paginas.calendario.textos.horario')} value={aberto.allDay ? tc('Dia inteiro') : `${HORA.format(aberto.start)}${aberto.end ? ` às ${HORA.format(aberto.end)}` : ''}`} />
            <Details label={t('paginas.calendario.textos.categoria')} value={aberto.category} />
          </div>
        )}
      </Dialog>
    </div>
  );
}
