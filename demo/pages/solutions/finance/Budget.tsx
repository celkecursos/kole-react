import { useState } from 'react';
import {
  Button,
  CurrencyField,
  Card,
  BarChart,
  Stat,
  StatGroup,
  DropdownMenu,
  Progress,
  Money,
  daysBetween,
  formatCurrency,
  formatPercent,
  monthsInPeriod,
  inPeriod,
  toDate,
  periodLabel,
  sumCurrency,
  useToast,
} from '../../../../src';
import { day, today, type Category } from './data';
import { FinanceHeader, CategoryIcon, useCurrency } from './common';
import { actions, categoriesOf, ofSpace, inRange, budgetOf, useFinance } from './state';
import { ROUTES } from './routes';
import { useT } from '../../../i18n/useT';

function BudgetEditor({ category, value }: { category: Category; value: number }) {
  const { t, language } = useT();
  const toast = useToast();
  const [next, setNew] = useState<number | null>(value);
  return (
    <DropdownMenu icon="pencil" aria-label={t('pages.finBudget.texts.changeBudget', { name: category.name })} tooltip={t('pages.finBudget.texts.changeBudget2')} noArrow appearance="text" severity="secondary" size="small" align="end" closeOn="outside">
      {(close) => (
        <form
          className="fin-budget-edit"
          onSubmit={(e) => {
            e.preventDefault();
            if (next === null || next < 0) return;
            actions.setBudget(category.id, next);
            toast.success(t('pages.finBudget.texts.budgetUpdated'), t('pages.finBudget.texts.perMonth', { name: category.name, value: formatCurrency(next, { language }) }));
            close();
          }}
        >
          <CurrencyField label={t('pages.finBudget.texts.perMonth2', { name: category.name })} value={next} onChange={setNew} autoFocus />
          <Button type="submit" label={t('pages.finBudget.texts.save')} size="small" />
        </form>
      )}
    </DropdownMenu>
  );
}

export function Budget({ navigate }: { navigate: (r: string) => void }) {
  const { t, language, tc } = useT();
  const { space, period, entries, budgets } = useFinance();
  const currency = useCurrency();
  const months = monthsInPeriod(period).length;
  const doPeriodo = inRange(ofSpace(entries, space), period);

  const rows = categoriesOf(space, 'expense').map((c) => {
    const spent = sumCurrency(doPeriodo.filter((l) => l.type === 'expense' && l.category === c.id).map((l) => l.value));
    const monthly = budgetOf(c, budgets);
    const limit = monthly * months;
    return { c, spent, monthly, limit, share: limit ? spent / limit : 0 };
  });
  const budgeted = sumCurrency(rows.map((l) => l.limit));
  const gasto = sumCurrency(rows.map((l) => l.spent));
  const passed = rows.filter((l) => l.limit && l.spent > l.limit);

  // the expected pace: how much of the period has gone by
  const inProgress = inPeriod(today(), period);
  const total = daysBetween(period.from, period.until) + 1;
  const past = inProgress ? daysBetween(period.from, day(0)) + 1 : toDate(period.until) < today() ? total : 0;
  const pace = (past / total) * 100;

  return (
    <div className="demo-stack">
      <FinanceHeader title={t('pages.finBudget.title')} icon="target" />

      <StatGroup>
        <Stat label={t('pages.finBudget.texts.budgeted')} icon="target" color="var(--chart-1)" value={currency(budgeted, { cents: false })} description={months === 1 ? t('pages.finBudget.texts.month') : t('pages.finBudget.texts.months', { months })} />
        <Stat label={t('pages.finBudget.texts.spent')} icon="trending-down" color="var(--danger-solid)" value={currency(gasto)} description={t('pages.finBudget.texts.budgetIncludingWhatAlready', { value: formatPercent(budgeted ? (gasto / budgeted) * 100 : 0, { decimals: 0 , language }) })} />
        <Stat label={t('pages.finBudget.texts.available')} icon="wallet" color="var(--success-solid)" value={currency(Math.max(0, budgeted - gasto))} description={inProgress ? t('pages.finBudget.texts.daysUntilEndPeriod', { v: total - past }) : periodLabel(period, { language })} />
        <Stat
          label={t('pages.finBudget.texts.overLimit')}
          icon="circle-alert"
          color={passed.length ? 'var(--danger-solid)' : 'var(--success-solid)'}
          value={String(passed.length)}
          description={passed.length ? passed.map((l) => tc(l.c.name)).join(', ') : t('pages.finBudget.texts.noCategoryWentOver')}
        />
      </StatGroup>

      <Card title={t('pages.finBudget.sections.category')} subtitle={inProgress ? t('pages.finBudget.texts.markBarExpectedPace', { value: formatPercent(pace, { decimals: 0 , language }) }) : undefined}>
        <ul className="fin-budget-table">
          {rows.map(({ c, spent: g, monthly, limit, share }) => {
            const remaining = sumCurrency([limit, -g]);
            // fixed bills go out at the start of the month: the pace is only a reference, the color follows the limit
            const color = share > 1 ? 'danger' : share >= 0.9 ? 'warning' : 'success';
            return (
              <li key={c.id} className="fin-budget-line">
                <CategoryIcon category={c} />
                <div className="fin-budget-body">
                  <div className="fin-budget-top">
                    <button type="button" className="fin-link" onClick={() => {
                      actions.filterRequest({ category: c.id });
                      navigate(ROUTES.entries);
                    }}>
                      {tc(c.name)}
                    </button>
                    <small>
                      <Money value={g} strong />{t('pages.finBudget.texts.of')}<Money value={limit} cents={false} />
                    </small>
                  </div>
                  <Progress value={Math.min(100, share * 100)} height="sm" color={color} milestones={inProgress ? [pace] : undefined} label={t('pages.finBudget.texts.budget', { name: c.name, value: formatPercent(share * 100, { decimals: 0 , language }) })} />
                  <small className={`fin-budget-remaining${remaining < 0 ? ' is-passou' : ''}`}>
                    {limit === 0 ? tc('Sem orçamento') : remaining >= 0 ? <>{t('pages.finBudget.texts.left')}<Money value={remaining} /></> : <>{t('pages.finBudget.texts.over')}<Money value={-remaining} /></>}
                  </small>
                </div>
                <BudgetEditor category={c} value={monthly} />
              </li>
            );
          })}
        </ul>
      </Card>

      <Card>
        <BarChart
          title={t('pages.finBudget.texts.spendingBudgetCategory')}
          orientation="horizontal"
          data={rows.map((l) => ({ category: tc(l.c.name), budgeted: l.limit, spent: l.spent }))}
          xAxis={{ key: 'category', type: 'category', label: t('pages.finBudget.texts.category') }}
          yAxis={{ format: (v) => currency(v, { compact: true }) }}
          series={[
            { key: 'budgeted', label: t('pages.finBudget.texts.budgeted'), color: 'var(--t5)' },
            { key: 'spent', label: t('pages.finBudget.texts.spent'), color: 'var(--chart-1)' },
          ]}
          height={Math.max(260, rows.length * 44)}
        />
      </Card>
    </div>
  );
}
