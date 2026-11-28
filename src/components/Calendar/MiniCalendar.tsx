import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { cx } from '../../utils/cx';
import { Button } from '../Button/Button';
import { DIA_LONGO, MES, NOMES_DIA, TXT, usarIdiomaCalendario, chave, diaPelaTecla, gradeDoMes, meiaNoite, mesmoDia, primeiraMaiuscula } from './calendarDates';
import './MiniCalendar.css';
import { useLanguage } from '../../i18n/context';
import { weekdayNames } from '../../i18n/languages';

const LETRA_PT = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export interface MiniCalendarProps {
  /** Chosen day (highlighted). */
  value?: Date | null;
  onSelect?: (dia: Date) => void;
  /** Days with a dot (e.g. the ones with an event). */
  checked?: Date[];
  /** Highlighted range, with an exclusive `end` (e.g. the `CalendarPeriod` of the visible week in `Calendar`). */
  featured?: { start: Date; end: Date } | null;
  /** First day of the week: `0` = Sunday (default), `1` = Monday. */
  weekStart?: 0 | 1;
  /** The shown month changed (arrows or keyboard): the app can fetch its `checked`. */
  onMonthChange?: (mes: Date) => void;
  /** The calendar's "today" (for tests). Default: the current date. */
  today?: Date;
  /** Name for screen readers. Default: "Escolher dia". */
  label?: string;
  className?: string;
}

/**
 * Small one-month calendar, for the side column of a schedule: picks the day
 * (arrows, Home/End, Page Up/Down and Enter also work) and shows the days with events.
 * Moves to the month of `value` on its own when it changes.
 */
export function MiniCalendar({
  value: valor,
  onSelect: aoEscolher,
  checked: marcados = [],
  featured: destaque,
  weekStart: inicioSemana = 0,
  onMonthChange: aoMudarMes,
  today: hojeProp,
  label: rotuloProp,
  className,
}: MiniCalendarProps) {
  const idioma = useLanguage();
  usarIdiomaCalendario(idioma);
  const rotulo = rotuloProp ?? TXT.escolherDia;
  // pt-BR: D S T Q Q S S, as always; other languages: Intl's initial
  const letras = idioma === 'pt-BR' ? LETRA_PT : weekdayNames(idioma, 'narrow');
  const hoje = meiaNoite(hojeProp ?? new Date());
  const inicial = meiaNoite(valor ?? hoje);
  const [mes, setMes] = useState(() => new Date(inicial.getFullYear(), inicial.getMonth(), 1));
  const [foco, setFoco] = useState(inicial);
  const grade = useRef<HTMLDivElement>(null);
  const peloTeclado = useRef(false);

  const valorMs = valor ? meiaNoite(valor).getTime() : null;
  useEffect(() => {
    if (valorMs == null) return;
    const v = new Date(valorMs);
    setFoco(v);
    setMes((m) => (m.getMonth() === v.getMonth() && m.getFullYear() === v.getFullYear() ? m : new Date(v.getFullYear(), v.getMonth(), 1)));
  }, [valorMs]);

  const avisoMes = useRef(aoMudarMes);
  avisoMes.current = aoMudarMes;
  const primeiraVez = useRef(true);
  useEffect(() => {
    if (primeiraVez.current) {
      primeiraVez.current = false;
      return;
    }
    avisoMes.current?.(mes);
  }, [mes.getTime()]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!peloTeclado.current) return;
    peloTeclado.current = false;
    grade.current?.querySelector<HTMLElement>(`[data-day="${chave(foco)}"]`)?.focus();
  }, [foco, mes]);

  const dias = useMemo(() => gradeDoMes(mes, inicioSemana), [mes, inicioSemana]);
  const comEvento = useMemo(() => new Set(marcados.map(chave)), [marcados]);
  const ini = destaque ? meiaNoite(destaque.start) : null;
  const fim = destaque ? destaque.end : null;
  // the focusable day always stays in the shown month
  const focoNoMes = foco.getMonth() === mes.getMonth() && foco.getFullYear() === mes.getFullYear() ? foco : new Date(mes.getFullYear(), mes.getMonth(), 1);

  const irMes = (n: number) => {
    const novo = new Date(mes.getFullYear(), mes.getMonth() + n, 1);
    setMes(novo);
    setFoco(novo);
  };
  const escolher = (dia: Date) => {
    setFoco(dia);
    if (dia.getMonth() !== mes.getMonth()) setMes(new Date(dia.getFullYear(), dia.getMonth(), 1));
    aoEscolher?.(dia);
  };
  const teclar = (e: KeyboardEvent, dia: Date) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      escolher(dia);
      return;
    }
    const alvo = diaPelaTecla(e.key, dia, inicioSemana);
    if (!alvo) return;
    e.preventDefault();
    peloTeclado.current = true;
    setFoco(alvo);
    if (alvo.getMonth() !== mes.getMonth() || alvo.getFullYear() !== mes.getFullYear()) setMes(new Date(alvo.getFullYear(), alvo.getMonth(), 1));
  };

  const titulo = primeiraMaiuscula(MES.format(mes));
  const cabecalhos = Array.from({ length: 7 }, (_, i) => (i + inicioSemana) % 7);

  return (
    <div className={cx('kl-minical', className)} role="group" aria-label={rotulo}>
      <div className="kl-minical-top">
        <span className="kl-minical-title" aria-live="polite">
          {titulo}
        </span>
        <Button icon="chevron-left" aria-label={TXT.anterior.month} tooltip={TXT.anterior.month} severity="secondary" appearance="text" size="small" onClick={() => irMes(-1)} />
        <Button icon="chevron-right" aria-label={TXT.proximo.month} tooltip={TXT.proximo.month} severity="secondary" appearance="text" size="small" onClick={() => irMes(1)} />
      </div>
      <div ref={grade} className="kl-minical-grid" role="grid" aria-label={titulo}>
        <div className="kl-minical-row" role="row">
          {cabecalhos.map((d) => (
            <span key={d} className="kl-minical-head" role="columnheader" aria-label={NOMES_DIA[d]}>
              {letras[d]}
            </span>
          ))}
        </div>
        {Array.from({ length: 6 }, (_, s) => (
          <div key={s} className="kl-minical-row" role="row">
            {dias.slice(s * 7, s * 7 + 7).map((dia) => {
              const escolhido = !!valor && mesmoDia(dia, valor);
              const naFaixa = !!ini && !!fim && dia >= ini && dia < fim;
              const temEvento = comEvento.has(chave(dia));
              return (
                <div
                  key={chave(dia)}
                  data-day={chave(dia)}
                  role="gridcell"
                  tabIndex={mesmoDia(dia, focoNoMes) ? 0 : -1}
                  aria-selected={escolhido}
                  aria-current={mesmoDia(dia, hoje) ? 'date' : undefined}
                  aria-label={`${DIA_LONGO.format(dia)}${temEvento ? TXT.comEventos : ''}`}
                  className={cx(
                    'kl-minical-day',
                    dia.getMonth() !== mes.getMonth() && 'is-fora',
                    mesmoDia(dia, hoje) && 'is-hoje',
                    escolhido && 'is-escolhido',
                    naFaixa && 'is-faixa',
                    naFaixa && ini && mesmoDia(dia, ini) && 'is-faixa-ini',
                    naFaixa && fim && dia.getTime() === new Date(fim.getFullYear(), fim.getMonth(), fim.getDate() - 1).getTime() && 'is-faixa-fim',
                    temEvento && 'is-marcado',
                  )}
                  onClick={() => escolher(dia)}
                  onKeyDown={(e) => teclar(e, dia)}
                >
                  <span className="kl-minical-num" aria-hidden="true">
                    {dia.getDate()}
                  </span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
