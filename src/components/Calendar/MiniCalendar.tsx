import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { cx } from '../../utils/cx';
import { Button } from '../Button/Button';
import { DIA_LONGO, MES, NOMES_DIA, TXT, usarIdiomaCalendario, chave, diaPelaTecla, gradeDoMes, meiaNoite, mesmoDia, primeiraMaiuscula } from './calendarDates';
import './MiniCalendar.css';
import { useLanguage } from '../../i18n/context';
import { weekdayNames } from '../../i18n/languages';

const LETRA_PT = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export interface MiniCalendarProps {
  /** Dia escolhido (destacado). */
  value?: Date | null;
  onSelect?: (dia: Date) => void;
  /** Dias com bolinha (ex.: os que têm evento). */
  checked?: Date[];
  /** Faixa destacada, com `end` exclusivo (ex.: o `CalendarPeriod` da semana visível no `Calendar`). */
  featured?: { start: Date; end: Date } | null;
  /** Primeiro dia da semana: `0` = domingo (padrão), `1` = segunda. */
  weekStart?: 0 | 1;
  /** O mês mostrado mudou (setas ou teclado): o app pode buscar os `checked` dele. */
  onMonthChange?: (mes: Date) => void;
  /** "Hoje" do calendário (para testes). Padrão: a data atual. */
  today?: Date;
  /** Nome para leitor de tela. Padrão: "Escolher dia". */
  label?: string;
  className?: string;
}

/**
 * Calendário pequeno de um mês, para a coluna lateral de uma agenda: escolhe o dia
 * (setas, Home/End, Page Up/Down e Enter também valem) e mostra os dias com evento.
 * Vai sozinho para o mês do `value` quando ele muda.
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
  // pt-BR: D S T Q Q S S, como sempre; outros idiomas: a inicial do Intl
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
  // o dia focável fica sempre no mês mostrado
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
