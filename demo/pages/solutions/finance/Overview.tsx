import {
  RowAction,
  Button,
  Card,
  ComboChart,
  DonutChart,
  Stat,
  StatGroup,
  Progress,
  DueBadge,
  Money,
  EmptyState,
  isoDate,
  formatCurrency,
  formatPercent,
  monthsInPeriod,
  toDate,
  sumCurrency,
  useToast,
  percentChange,
} from '../../../../src';
import { day, today, type Transaction } from './data';
import { FinanceHeader, CategoryIcon, AccountIcon, ACCOUNT_TYPE, dataBr, useTransactionEditor, useCurrency } from './common';
import {
  actions,
  categoria,
  categoriesOf,
  accountsOf,
  ofSpace,
  shiftedRange,
  inRange,
  budgetOf,
  byCategory,
  accountBalance,
  totals,
  useFinance,
  paysItself,
} from './state';
import { ROUTES } from './routes';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';
import { dateInLanguage } from '../../../i18n/formats';

const SHORT_MONTH = dateInLanguage({ month: 'short' });

/** End of each of the `n` months up to `ate`'s month (the current month stops at today). */
function monthEnds(until: string, n: number): string[] {
  const d = toDate(until);
  const isoToday = day(0);
  return Array.from({ length: n }, (_, i) => {
    const end = isoDate(new Date(d.getFullYear(), d.getMonth() - (n - 1 - i) + 1, 0));
    return end > isoToday ? isoToday : end;
  });
}

export function Overview({ navigate }: { navigate: (r: string) => void }) {
  const { t, language, tc } = useT();
  const { space, period, entries, budgets } = useFinance();
  const currency = useCurrency();
  const toast = useToast();
  const open = useTransactionEditor();
  const company = space === 'business';

  const all = ofSpace(entries, space);
  const inPeriod = inRange(all, period);
  const months = monthsInPeriod(period).length;
  const sum = totals(inPeriod);
  const ta = totals(inRange(all, shiftedRange(period, -months)));

  const accounts = accountsOf(space);
  const bank = accounts.filter((c) => c.type !== 'card');
  const balanceAt = (until: string) => sumCurrency(bank.map((c) => accountBalance(c, all, until)));
  const totalBalance = balanceAt(day(0));
  const ends = monthEnds(day(0), 6);

  // the 6 months ending at the end of the period
  const last = Array.from({ length: 6 }, (_, i) => {
    const end = toDate(period.until);
    const start = new Date(end.getFullYear(), end.getMonth() - 5 + i, 1);
    return { from: isoDate(start), until: isoDate(new Date(start.getFullYear(), start.getMonth() + 1, 0)) };
  });
  const series = last.map((m) => {
    const x = totals(inRange(all, m));
    return { month: m.from.slice(0, 7), income: x.income, expenses: x.expenses, result: x.balance };
  });

  const catExpenses = byCategory(inPeriod, 'expense');
  const pending = all
    .filter((l) => !l.paid && paysItself(l) && l.date <= day(15))
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .slice(0, 6);
  const budgeted = categoriesOf(space, 'expense')
    .filter((c) => budgetOf(c, budgets) > 0)
    .map((c) => {
      const spent = sumCurrency(inPeriod.filter((l) => l.type === 'expense' && l.category === c.id).map((l) => l.value));
      const limit = budgetOf(c, budgets) * months;
      return { c, spent, limit, share: spent / limit };
    })
    .sort((a, b) => b.share - a.share)
    .slice(0, 5);

  const margin = sum.income ? (sum.balance / sum.income) * 100 : 0;
  const varRec = percentChange(sum.income, ta.income);
  const varDesp = percentChange(sum.expenses, ta.expenses);
  const currencyAxis = { format: (v: number) => currency(v, { compact: true }) };

  const openCategory = (id: string) => {
    actions.filterRequest({ category: id });
    navigate(ROUTES.entries);
  };
  const pay = (l: Transaction) => {
    actions.checkPaid([l.id]);
    toast.success(l.type === 'income' ? t('pages.finOverview.texts.receiptRecorded') : t('pages.finOverview.texts.paymentRecorded'), `${tc(l.description)} · ${formatCurrency(l.value, { language })}`);
  };

  return (
    <div className="demo-stack">
      <FinanceHeader title={t('pages.finOverview.title')} icon="house" />

      <StatGroup>
        <Stat
          label={t('pages.finOverview.texts.balanceAccounts')}
          icon="landmark"
          color="var(--chart-1)"
          value={currency(totalBalance)}
          trend={ends.map(balanceAt)}
          description={t('pages.finOverview.texts.todayAcrossAccounts', { n: bank.length })}
          onClick={() => navigate(ROUTES.accounts)}
        />
        <Stat label={company ? t('pages.finOverview.texts.revenue') : t('pages.finOverview.texts.income')} icon="trending-up" color="var(--success-solid)" value={currency(sum.income)} change={varRec ?? undefined} description={t('pages.finOverview.texts.comparedPreviousPeriod')} />
        <Stat label={t('pages.finOverview.texts.expenses')} icon="trending-down" color="var(--danger-solid)" value={currency(sum.expenses)} change={varDesp ?? undefined} goodChange="low" description={t('pages.finOverview.texts.comparedPreviousPeriod')} />
        <Stat
          label={company ? t('pages.finOverview.texts.result') : t('pages.finOverview.texts.savings')}
          icon={company ? 'chart-column' : 'piggy-bank'}
          color={sum.balance >= 0 ? 'var(--chart-3)' : 'var(--danger-solid)'}
          value={currency(sum.balance, { sign: true })}
          description={sum.income ? `${formatPercent(margin, { language })} ${company ? tc('de margem') : tc('das receitas')}` : t('pages.finOverview.texts.noIncomePeriod')}
        />
      </StatGroup>

      <div className="fin-grid fin-grid--charts">
        <Card>
          <ComboChart
            title={t('pages.finOverview.texts.moneyOutOverLast')}
            description={t('pages.finOverview.texts.incomeExpensesResultEach', { value: SHORT_MONTH.format(toDate(period.until)) })}
            data={series}
            xAxis={{ key: 'month', type: 'date', label: t('pages.finOverview.texts.month') }}
            yAxis={currencyAxis}
            bars={[
              { key: 'income', label: t('pages.finOverview.texts.income'), color: 'var(--chart-pos)' },
              { key: 'expenses', label: t('pages.finOverview.texts.expenses'), color: 'var(--chart-neg)' },
            ]}
            rows={[{ key: 'result', label: t('pages.finOverview.texts.result'), color: 'var(--chart-1)', axis: 'left' }]}
            height={260}
          />
        </Card>
        <Card>
          <DonutChart
            title={t('pages.finOverview.texts.expensesCategory')}
            description={t('pages.finOverview.texts.clickSliceSeeTransactions')}
            data={catExpenses.map((d) => ({ label: tc(d.category.name), value: d.value, color: d.category.color, id: d.category.id }))}
            labelKey="label"
            valueKey="value"
            colorKey="color"
            maxSlices={7}
            format={(v) => currency(v)}
            center={{ label: t('pages.finOverview.texts.totalSpent'), value: currency(sum.expenses) }}
            onSelect={(d) => openCategory(d.id as string)}
            emptyText={t('pages.finOverview.texts.noExpensesPeriod')}
            legendPosition="below"
            height={210}
          />
        </Card>
      </div>

      <div className="fin-grid fin-grid--2">
        <Card
          title={t('pages.finOverview.sections.upcomingDueDates')}
          subtitle={t('pages.finOverview.texts.overdueDueNext15')}
          noBodyPadding
          footer={<Button label={t('pages.finOverview.texts.seePayablesReceivables')} appearance="text" icon="arrow-right" iconPosition="right" onClick={() => navigate(ROUTES.receivePay)} />}
        >
          {pending.length === 0 ? (
            <EmptyState title={t('pages.finOverview.texts.allUpDate')} description={t('pages.finOverview.texts.nothingDueNext15')} icon="circle-check" />
          ) : (
            <ul className="fin-rows">
              {pending.map((l) => (
                <li key={l.id} className="fin-line">
                  <CategoryIcon category={categoria(l.category)} transfer={l.type === 'transfer'} />
                  <button type="button" className="fin-line-text" onClick={() => open(l)}>
                    <strong>{tc(l.description)}</strong>
                    <DueBadge dueDate={l.date} now={today()} soonDays={3} />
                  </button>
                  <Money value={l.value} type={l.type === 'transfer' ? 'expense' : l.type} strong />
                  <RowAction icon="check" label={l.type === 'income' ? t('pages.finOverview.texts.markReceived') : t('pages.finOverview.texts.markPaid')} severity="primary" onClick={() => pay(l)} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title={t('pages.finOverview.sections.accounts')}
          subtitle={t('pages.finOverview.texts.balanceToday')}
          noBodyPadding
          footer={
            <div className="fin-footer-total">
              <span>{t('pages.finOverview.texts.totalAvailable')}</span>
              <Money value={totalBalance} strong />
            </div>
          }
        >
          <ul className="fin-rows">
            {accounts.map((c) => {
              const balance = accountBalance(c, all);
              return (
                <li key={c.id} className="fin-line">
                  <AccountIcon account={c} />
                  <button
                    type="button"
                    className="fin-line-text"
                    onClick={() => {
                      actions.filterRequest({ account: c.id });
                      navigate(ROUTES.entries);
                    }}
                  >
                    <strong>{tc(c.name)}</strong>
                    <small>
                      {tc(c.institution)} · {tc(ACCOUNT_TYPE[c.type])}
                    </small>
                  </button>
                  {c.type === 'card' ? (
                    <span className="fin-line-value">{rich(t('pages.finOverview.texts.statement'))}<Money value={Math.max(0, -balance)} strong />
                    </span>
                  ) : (
                    <Money value={balance} colorize={balance < 0} strong />
                  )}
                </li>
              );
            })}
          </ul>
        </Card>

        <Card
          title={months === 1 ? t('pages.finOverview.sections.monthlyBudget') : t('pages.finOverview.sections.budgetPeriod')}
          subtitle={t('pages.finOverview.texts.categoriesClosestLimit')}
          footer={<Button label={t('pages.finOverview.texts.seeBudget')} appearance="text" icon="arrow-right" iconPosition="right" onClick={() => navigate(ROUTES.budget)} />}
        >
          <div className="fin-budget-list">
            {budgeted.map(({ c, spent, limit, share }) => (
              <div key={c.id} className="fin-budget-item">
                <div className="fin-budget-top">
                  <CategoryIcon category={c} size="small" />
                  <span>{tc(c.name)}</span>
                  <small>
                    <Money value={spent} />{t('pages.finOverview.texts.of')}<Money value={limit} cents={false} />
                  </small>
                </div>
                <Progress value={Math.min(100, share * 100)} height="sm" color={share > 1 ? 'danger' : share > 0.85 ? 'warning' : 'success'} label={t('pages.finOverview.texts.budget', { name: c.name, value: formatPercent(share * 100, { decimals: 0 , language }) })} />
              </div>
            ))}
          </div>
        </Card>

        <Card
          title={t('pages.finOverview.sections.latestTransactions')}
          noBodyPadding
          footer={<Button label={t('pages.finOverview.texts.seeAll')} appearance="text" icon="arrow-right" iconPosition="right" onClick={() => navigate(ROUTES.entries)} />}
        >
          <ul className="fin-rows">
            {all
              .filter((l) => l.paid && l.date <= day(0))
              .slice(-6)
              .reverse()
              .map((l) => (
                <li key={l.id} className="fin-line">
                  <CategoryIcon category={categoria(l.category)} transfer={l.type === 'transfer'} />
                  <button type="button" className="fin-line-text" onClick={() => open(l)}>
                    <strong>{tc(l.description)}</strong>
                    <small>
                      {dataBr(l.date)} · {l.type === 'transfer' ? tc('Transferência') : tc(categoria(l.category)?.name)}
                    </small>
                  </button>
                  <Money value={l.value} type={l.type === 'transfer' ? 'neutral' : l.type} strong />
                </li>
              ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
