import { useState, type ReactNode } from 'react';
import { Button, Card, BarChart, Icon, isoDate, formatCurrency, formatPercent, monthsInPeriod, toDate, sumCurrency, useToast } from '../../../../src';
import type { DreGroup, Transaction } from './data';
import { FinanceHeader, useCurrency } from './common';
import { categoriesOf, ofSpace, inRange, useFinance } from './state';
import { useT } from '../../../i18n/useT';
import { dateInLanguage } from '../../../i18n/formats';

const MONTH = dateInLanguage({ month: 'short', year: '2-digit' });

interface Row {
  id: string;
  label: string;
  /** One value per month (the total is the sum). */
  values: number[];
  type: 'grupo' | 'item' | 'subtotal' | 'total' | 'percentual';
  /** Sign shown before the name: (−) deduction, (=) subtotal. */
  sign?: string;
  childList?: Row[];
}

const sum = (rows: Row[], n: number) => Array.from({ length: n }, (_, i) => sumCurrency(rows.map((l) => l.values[i])));
const less = (a: number[], b: number[]) => a.map((v, i) => sumCurrency([v, -b[i]]));

/** The columns: the period's months, or the 6 ending in it when the period is a single month. */
function reportMonths(p: { type: string; from: string; until: string }) {
  const list = monthsInPeriod({ type: 'custom', from: p.from, until: p.until });
  if (list.length > 1) return list;
  const d = toDate(p.from);
  return Array.from({ length: 6 }, (_, i) => isoDate(new Date(d.getFullYear(), d.getMonth() - 5 + i, 1)));
}

export function Reports() {
  const { t, language, tc } = useT();
  const { space, period, entries } = useFinance();
  const currency = useCurrency();
  const toast = useToast();
  const company = space === 'business';
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const months = reportMonths(period);
  const n = months.length;
  const intervals = months.map((m) => {
    const d = toDate(m);
    return { from: m, until: isoDate(new Date(d.getFullYear(), d.getMonth() + 1, 0)) };
  });
  const all = ofSpace(entries, space);
  // accrual basis: the transaction date counts, paid or not
  const byMonth = intervals.map((i) => inRange(all, i));

  const items = (filter: (cat: { id: string; type: string; dre?: DreGroup }) => boolean, type: 'income' | 'expense'): Row[] =>
    categoriesOf(space, type)
      .filter(filter)
      .map((c) => ({
        id: c.id,
        label: tc(c.name),
        type: 'item' as const,
        values: byMonth.map((ls) => sumCurrency(ls.filter((l: Transaction) => l.category === c.id).map((l) => l.value))),
      }));
  const group = (id: string, label: string, childList: Row[], sign?: string): Row => ({ id, label, sign, type: 'grupo', childList, values: sum(childList, n) });

  let rows: Row[];
  if (company) {
    const income = group('receita', tc('Receita bruta'), items((c) => c.dre === 'income', 'income'));
    const deductions = group('deducoes', tc('Deduções e impostos'), items((c) => c.dre === 'deduction', 'expense'), '(−)');
    const net: Row = { id: 'liquida', label: t('pages.finReports.texts.netRevenue'), sign: '(=)', type: 'subtotal', values: less(income.values, deductions.values) };
    const costs = group('custos', tc('Custos dos serviços e produtos'), items((c) => c.dre === 'cost', 'expense'), '(−)');
    const raw: Row = { id: 'bruto', label: t('pages.finReports.texts.grossProfit'), sign: '(=)', type: 'subtotal', values: less(net.values, costs.values) };
    const expenses = group('despesas', tc('Despesas operacionais'), items((c) => c.dre === 'expense', 'expense'), '(−)');
    const operating: Row = { id: 'operacional', label: t('pages.finReports.texts.operatingResult'), sign: '(=)', type: 'subtotal', values: less(raw.values, expenses.values) };
    const finIncome = items((c) => c.dre === 'financial', 'income');
    const finExpense = items((c) => c.dre === 'financial', 'expense').map((l) => ({ ...l, values: l.values.map((v) => -v) }));
    const financial = group('financeiro', tc('Resultado financeiro'), [...finIncome, ...finExpense], '(±)');
    const liquido: Row = { id: 'liquido', label: t('pages.finReports.texts.netResult'), sign: '(=)', type: 'total', values: sum([operating, financial], n) };
    const margin: Row = { id: 'margem', label: t('pages.finReports.texts.netMargin'), type: 'percentual', values: liquido.values.map((v, i) => (income.values[i] ? (v / income.values[i]) * 100 : 0)) };
    rows = [income, deductions, net, costs, raw, expenses, operating, financial, liquido, margin];
  } else {
    const income = group('receitas', tc('Receitas'), items(() => true, 'income'));
    const expenses = group('despesas', tc('Despesas'), items(() => true, 'expense'), '(−)');
    const result: Row = { id: 'resultado', label: t('pages.finReports.texts.leftOverMonth'), sign: '(=)', type: 'total', values: less(income.values, expenses.values) };
    const fee: Row = { id: 'taxa', label: t('pages.finReports.texts.savingsRate'), type: 'percentual', values: result.values.map((v, i) => (income.values[i] ? (v / income.values[i]) * 100 : 0)) };
    rows = [income, expenses, result, fee];
  }
  const base = rows[0];
  const totalBase = sumCurrency(base.values);
  const final = rows.find((l) => l.type === 'total')!;
  const total = (l: Row) => (l.type === 'percentual' ? (totalBase ? (sumCurrency(final.values) / totalBase) * 100 : 0) : sumCurrency(l.values));

  const toggle = (id: string) =>
    setOpen((a) => {
      const x = new Set(a);
      if (x.has(id)) x.delete(id);
      else x.add(id);
      return x;
    });
  const openAll = rows.filter((l) => l.childList).every((l) => open.has(l.id));

  const cell = (l: Row, v: number) => (l.type === 'percentual' ? formatPercent(v, { language }) : currency(v, { cents: false }));

  const exportValue = () => {
    const names = months.map((m) => MONTH.format(toDate(m)));
    const csv = (v: number, l: Row) => (l.type === 'percentual' ? formatPercent(v, { language }) : formatCurrency(v, { noSymbol: true , language }));
    const flat = rows.flatMap((l) => [l, ...(l.childList ?? [])]);
    const content = [
      [tc('Linha'), ...names, tc('Total')].join(';'),
      ...flat.map((l) => [`${l.type === 'item' ? '   ' : ''}${l.sign ? `${l.sign} ` : ''}${tc(l.label)}`, ...l.values.map((v) => csv(v, l)), csv(total(l), l)].map((c) => `"${c}"`).join(';')),
    ].join('\r\n');
    // BOM: Excel opens the accents correctly
    const url = URL.createObjectURL(new Blob(['﻿', content], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${company ? 'dre' : 'resumo-por-categoria'}-${months[0].slice(0, 7)}-a-${months[n - 1].slice(0, 7)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t('pages.finReports.texts.spreadsheetGenerated'), a.download);
  };

  const tableRow = (l: Row, child = false): ReactNode => {
    const aberto = open.has(l.id);
    const t = total(l);
    return (
      <tr key={l.id} className={`fin-dre-${l.type}${child ? ' fin-dre-child' : ''}`}>
        <th scope="row">
          {l.childList ? (
            <button type="button" className="fin-dre-open" aria-expanded={aberto} onClick={() => toggle(l.id)}>
              <Icon icon={aberto ? 'chevron-down' : 'chevron-right'} />
              {l.sign && <span className="fin-dre-sign">{l.sign}</span>}
              {tc(l.label)}
            </button>
          ) : (
            <span className="fin-dre-name">
              {l.sign && <span className="fin-dre-sign">{l.sign}</span>}
              {tc(l.label)}
            </span>
          )}
        </th>
        {l.values.map((v, i) => (
          <td key={i} className={v < 0 && l.type !== 'item' ? 'is-neg' : undefined}>
            {cell(l, v)}
          </td>
        ))}
        <td className={`fin-dre-total${t < 0 && l.type !== 'item' ? ' is-neg' : ''}`}>{cell(l, t)}</td>
        <td className="fin-dre-vertical">{l.type === 'percentual' || !totalBase ? '' : formatPercent((t / totalBase) * 100, { language })}</td>
      </tr>
    );
  };

  return (
    <div className="demo-stack">
      <FinanceHeader title={company ? t('pages.finReports.texts.pL') : t('pages.finReports.title')} icon="file-spreadsheet" actions={<Button label={t('pages.finReports.texts.exportCsv')} icon="download" appearance="outline" severity="secondary" onClick={exportValue} />}>
        {company
          ? tc('Demonstração do resultado pelo regime de competência: cada lançamento conta no mês da sua data, pago ou não. Transferências entre contas ficam de fora.')
          : tc('Receitas e despesas de cada categoria, mês a mês. Transferências entre as suas contas ficam de fora.')}
      </FinanceHeader>

      <Card noBodyPadding>
        <div className="fin-dre-bar">
          <strong>{company ? tc('Demonstração do resultado') : tc('Resumo por categoria')}</strong>
          <Button
            label={openAll ? t('pages.finReports.texts.collapseAll') : t('pages.finReports.texts.expandAll')}
            icon={openAll ? 'chevrons-left' : 'chevrons-right'}
            appearance="text"
            severity="secondary"
            size="small"
            onClick={() => setOpen(openAll ? new Set() : new Set(rows.filter((l) => l.childList).map((l) => l.id)))}
          />
        </div>
        <div className="fin-dre-scroll" tabIndex={0} role="region" aria-label={t('pages.finReports.texts.reportTableScrollSideways')}>
          <table className="fin-dre">
            <thead>
              <tr>
                <th scope="col">{company ? tc('Conta') : tc('Categoria')}</th>
                {months.map((m) => (
                  <th key={m} scope="col">
                    {MONTH.format(toDate(m))}
                  </th>
                ))}
                <th scope="col">{t('pages.finReports.texts.total')}</th>
                <th scope="col" title={t('pages.finReports.texts.verticalAnalysisShareFirst')}>{t('pages.finReports.texts.va')}</th>
              </tr>
            </thead>
            <tbody>{rows.map((l) => [tableRow(l), ...(open.has(l.id) ? (l.childList ?? []).map((f) => tableRow(f, true)) : [])])}</tbody>
          </table>
        </div>
      </Card>

      <Card>
        <BarChart
          title={company ? t('pages.finReports.texts.netResultMonth') : t('pages.finReports.texts.howMuchWasLeft')}
          data={months.map((m, i) => ({ month: m.slice(0, 7), result: final.values[i] }))}
          xAxis={{ key: 'month', type: 'date', label: t('pages.finReports.texts.month') }}
          yAxis={{ format: (v) => currency(v, { compact: true }) }}
          series={[{ key: 'result', label: tc(final.label) }]}
          diverging
          labelsOnBars
          height={240}
        />
      </Card>
    </div>
  );
}
