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
  period: Period | ((now: Date) => Period);
}

export interface PeriodNavigatorProps {
  value: Period;
  onChange: (period: Period) => void;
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

function languageShortcuts(t: Messages['period']): PeriodShortcut[] {
  const r = [t.thisMonth, t.lastMonth, t.thisQuarter, t.thisYear, t.lastYear];
  return PERIOD_SHORTCUTS.map((a, i) => ({ ...a, label: r[i] }));
}

const equal = (a: Period, b: Period) => a.type === b.type && a.from === b.from && a.until === b.until;

/**
 * "‹ novembro de 2026 ›": steps month by month (or quarter, year, range)
 * with the arrows, and the label opens the shortcuts and the custom range.
 */
export function PeriodNavigator({ value, onChange, shortcuts: shortcutsProp, custom: custom = true, now, label: labelProp, size, className }: PeriodNavigatorProps) {
  const tp = useMessages().period;
  const language = useLanguage();
  const label = labelProp ?? tp.label;
  const shortcuts = shortcutsProp ?? languageShortcuts(tp);
  const today = now ?? new Date();
  const type: PeriodType = value.type;
  const previous = shiftPeriod(value, -1);
  const next = shiftPeriod(value, 1);
  const t = periodLabel(value, { language });
  const text = t[0].toUpperCase() + t.slice(1);

  return (
    <div className={cx('kl-period', className)} role="group" aria-label={label}>
      <Button
        icon="chevron-left"
        appearance="outline"
        severity="secondary"
        size={size}
        aria-label={`${tp.previous[type]}: ${periodLabel(previous, { language })}`}
        tooltip={tp.previous[type]}
        onClick={() => onChange(previous)}
      />
      <DropdownMenu
        label={text}
        icon="calendar"
        appearance="outline"
        severity="secondary"
        size={size}
        noArrow
        align="center"
        closeOn="outside"
        className="kl-period-menu"
        aria-label={interpolate(tp.choose, { label, period: text })}
      >
        {(close) => (
          <PeriodPanel
            value={value}
            shortcuts={shortcuts}
            custom={custom}
            now={today}
            onSelect={(p) => {
              onChange(p);
              close();
            }}
          />
        )}
      </DropdownMenu>
      <Button
        icon="chevron-right"
        appearance="outline"
        severity="secondary"
        size={size}
        aria-label={`${tp.next[type]}: ${periodLabel(next, { language })}`}
        tooltip={tp.next[type]}
        onClick={() => onChange(next)}
      />
    </div>
  );
}

function PeriodPanel({
  value,
  shortcuts,
  custom,
  now,
  onSelect,
}: {
  value: Period;
  shortcuts: PeriodShortcut[];
  custom: boolean;
  now: Date;
  onSelect: (p: Period) => void;
}) {
  const tx = useMessages();
  const language = useLanguage();
  const [de, setFrom] = useState(value.from);
  const [until, setUntil] = useState(value.until);
  const inverted = !!de && !!until && de > until;
  const valid = !!de && !!until && !inverted;

  return (
    <div className="kl-period-panel">
      <div className="kl-period-shortcuts">
        {shortcuts.map((a) => {
          const p = typeof a.period === 'function' ? a.period(now) : a.period;
          const current = equal(p, value);
          return (
            <button key={a.label} type="button" className={cx('kl-period-shortcut', current && 'is-current')} aria-current={current || undefined} onClick={() => onSelect(p)}>
              {a.label}
              <span>{periodLabel(p, { short: true, now, language })}</span>
            </button>
          );
        })}
      </div>
      {custom && (
        <form
          className="kl-period-custom"
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) onSelect({ type: 'custom', from: de, until });
          }}
        >
          <strong>{tx.period.custom}</strong>
          <div className="kl-period-dates">
            <DateField label={tx.period.from} value={de} onChange={setFrom} max={until || undefined} />
            <DateField label={tx.period.until} value={until} onChange={setUntil} min={de || undefined} error={inverted ? tx.period.beforeStart : undefined} />
          </div>
          <Button type="submit" label={tx.common.apply} size="small" disabled={!valid} />
        </form>
      )}
    </div>
  );
}

