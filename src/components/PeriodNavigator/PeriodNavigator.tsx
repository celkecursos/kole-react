import { useState } from 'react';
import type { Messages } from '../../i18n/pt-BR';
import { cx } from '../../utils/cx';
import { shiftPeriod, periodOf, periodLabel, type Period, type PeriodType } from '../../utils/period';
import { Button, type ButtonProps } from '../Button/Button';
import { DateField } from '../TextField/TextField';
import { DropdownMenu } from '../DropdownMenu/DropdownMenu';
import './PeriodNavigator.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export interface PeriodShortcut {
  label: string;
  /** The period, or a function of "now" (e.g. last month). */
  period: Period | ((agora: Date) => Period);
}

export interface PeriodNavigatorProps {
  value: Period;
  onChange: (periodo: Period) => void;
  /** Panel shortcuts. Default: this month, last month, this quarter, this year and last year. */
  shortcuts?: PeriodShortcut[];
  /** Free range (from/to) in the panel. Default `true`. */
  custom?: boolean;
  /** Reference "today" (tests, server time zone). */
  now?: Date;
  /** Group name for screen readers. Default "Período". */
  label?: string;
  size?: ButtonProps['size'];
  className?: string;
}

/** Default shortcuts with labels in pt-BR (without `shortcuts`, the component uses the active language's). */
export const PERIOD_SHORTCUTS: PeriodShortcut[] = [
  { label: 'Este mês', period: (a) => periodOf('month', a) },
  { label: 'Mês passado', period: (a) => shiftPeriod(periodOf('month', a), -1) },
  { label: 'Este trimestre', period: (a) => periodOf('quarter', a) },
  { label: 'Este ano', period: (a) => periodOf('year', a) },
  { label: 'Ano passado', period: (a) => shiftPeriod(periodOf('year', a), -1) },
];

function atalhosDoIdioma(t: Messages['periodo']): PeriodShortcut[] {
  const r = [t.esteMes, t.mesPassado, t.esteTrimestre, t.esteAno, t.anoPassado];
  return PERIOD_SHORTCUTS.map((a, i) => ({ ...a, label: r[i] }));
}

const igual = (a: Period, b: Period) => a.type === b.type && a.from === b.from && a.until === b.until;

/**
 * "‹ novembro de 2026 ›": steps month by month (or quarter, year, range)
 * with the arrows, and the label opens the shortcuts and the custom range.
 */
export function PeriodNavigator({ value: valor, onChange: aoMudar, shortcuts: atalhosProp, custom: personalizado = true, now: agora, label: rotuloProp, size: tamanho, className }: PeriodNavigatorProps) {
  const tp = useMessages().periodo;
  const idioma = useLanguage();
  const rotulo = rotuloProp ?? tp.rotulo;
  const atalhos = atalhosProp ?? atalhosDoIdioma(tp);
  const hoje = agora ?? new Date();
  const tipo: PeriodType = valor.type;
  const anterior = shiftPeriod(valor, -1);
  const proximo = shiftPeriod(valor, 1);
  const t = periodLabel(valor, { language: idioma });
  const texto = t[0].toUpperCase() + t.slice(1);

  return (
    <div className={cx('kl-period', className)} role="group" aria-label={rotulo}>
      <Button
        icon="chevron-left"
        appearance="outline"
        severity="secondary"
        size={tamanho}
        aria-label={`${tp.anterior[tipo]}: ${periodLabel(anterior, { language: idioma })}`}
        tooltip={tp.anterior[tipo]}
        onClick={() => aoMudar(anterior)}
      />
      <DropdownMenu
        label={texto}
        icon="calendar"
        appearance="outline"
        severity="secondary"
        size={tamanho}
        noArrow
        align="center"
        closeOn="outside"
        className="kl-period-menu"
        aria-label={interpolate(tp.escolher, { rotulo, periodo: texto })}
      >
        {(fechar) => (
          <PainelPeriodo
            value={valor}
            shortcuts={atalhos}
            custom={personalizado}
            now={hoje}
            onSelect={(p) => {
              aoMudar(p);
              fechar();
            }}
          />
        )}
      </DropdownMenu>
      <Button
        icon="chevron-right"
        appearance="outline"
        severity="secondary"
        size={tamanho}
        aria-label={`${tp.proximo[tipo]}: ${periodLabel(proximo, { language: idioma })}`}
        tooltip={tp.proximo[tipo]}
        onClick={() => aoMudar(proximo)}
      />
    </div>
  );
}

function PainelPeriodo({
  value: valor,
  shortcuts: atalhos,
  custom: personalizado,
  now: agora,
  onSelect: aoEscolher,
}: {
  value: Period;
  shortcuts: PeriodShortcut[];
  custom: boolean;
  now: Date;
  onSelect: (p: Period) => void;
}) {
  const tx = useMessages();
  const idioma = useLanguage();
  const [de, setDe] = useState(valor.from);
  const [ate, setAte] = useState(valor.until);
  const invertido = !!de && !!ate && de > ate;
  const valido = !!de && !!ate && !invertido;

  return (
    <div className="kl-period-panel">
      <div className="kl-period-shortcuts">
        {atalhos.map((a) => {
          const p = typeof a.period === 'function' ? a.period(agora) : a.period;
          const atual = igual(p, valor);
          return (
            <button key={a.label} type="button" className={cx('kl-period-shortcut', atual && 'is-atual')} aria-current={atual || undefined} onClick={() => aoEscolher(p)}>
              {a.label}
              <span>{periodLabel(p, { curto: true, now: agora, language: idioma })}</span>
            </button>
          );
        })}
      </div>
      {personalizado && (
        <form
          className="kl-period-custom"
          onSubmit={(e) => {
            e.preventDefault();
            if (valido) aoEscolher({ type: 'custom', from: de, until: ate });
          }}
        >
          <strong>{tx.periodo.livre}</strong>
          <div className="kl-period-dates">
            <DateField label={tx.periodo.de} value={de} onChange={setDe} max={ate || undefined} />
            <DateField label={tx.periodo.ate} value={ate} onChange={setAte} min={de || undefined} error={invertido ? tx.periodo.antesDoInicio : undefined} />
          </div>
          <Button type="submit" label={tx.comum.aplicar} size="small" disabled={!valido} />
        </form>
      )}
    </div>
  );
}

