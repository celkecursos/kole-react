import { useState } from 'react';
import { Alert, Card, ChoiceGroup, LineChart, Stat, StatGroup, Table, Money, toDate, sumCurrency } from '../../../../src';
import { day, type Transaction } from './data';
import { FinanceHeader, dataBr, useCurrency } from './common';
import { accountsOf, ofSpace, effect, accountBalance, useFinance } from './state';
import { useT } from '../../../i18n/useT';
import { dateInLanguage } from '../../../i18n/formats';

type Horizon = '30' | '60' | '90';
const PAST = 30;
const SHORT = dateInLanguage({ day: '2-digit', month: '2-digit' });

interface Week {
  id: string;
  from: string;
  until: string;
  entries: number;
  outflows: number;
  balance: number;
}

export function CashFlow() {
  const { t, tc } = useT();
  const { space, entries: lancamentos } = useFinance();
  const currency = useCurrency();
  const [horizon, setHorizon] = useState<Horizon>('60');
  const future = Number(horizon);
  const all = ofSpace(lancamentos, space);
  // cash = liquid accounts (no investments nor cards: the statement counts when paid)
  const cash = accountsOf(space).filter((c) => c.type !== 'card' && c.type !== 'investment');
  const ids = new Set(cash.map((c) => c.id));
  const netEffect = (l: Transaction) => sumCurrency(cash.map((c) => effect(l, c.id)));
  const touches = (l: Transaction) => ids.has(l.account) || (!!l.targetAccount && ids.has(l.targetAccount));
  const today = day(0);

  const todayBalance = sumCurrency(cash.map((c) => accountBalance(c, all)));
  // forecast: everything pending; overdue counts as if it went out today
  const planned = all.filter((l) => !l.paid && touches(l) && l.date <= day(future));
  const forecastIn = (d: string) => planned.filter((l) => (l.date < today ? today : l.date) === d);

  const points: { day: string; actual: number | null; projected: number | null }[] = [];
  for (let i = -PAST; i < 0; i++) points.push({ day: day(i), actual: sumCurrency(cash.map((c) => accountBalance(c, all, day(i)))), projected: null });
  let cumulative = todayBalance;
  const projection: { day: string; balance: number }[] = [];
  for (let i = 0; i <= future; i++) {
    const d = day(i);
    cumulative = sumCurrency([cumulative, ...forecastIn(d).map(netEffect)]);
    projection.push({ day: d, balance: cumulative });
    // today shows on both lines: one continues the other
    points.push({ day: d, actual: i === 0 ? todayBalance : null, projected: cumulative });
  }
  const entries = sumCurrency(planned.map(netEffect).filter((v) => v > 0));
  const outflows = sumCurrency(planned.map(netEffect).filter((v) => v < 0).map((v) => -v));
  const smallest = projection.reduce((a, b) => (b.balance < a.balance ? b : a), projection[0]);
  const final = projection[projection.length - 1].balance;

  const weeks: Week[] = [];
  for (let i = 0; i <= future; i += 7) {
    const from = day(i);
    const until = day(Math.min(future, i + 6));
    const ofWeek = planned.filter((l) => {
      const d = l.date < today ? today : l.date;
      return d >= from && d <= until;
    });
    const values = ofWeek.map(netEffect);
    weeks.push({
      id: from,
      from,
      until,
      entries: sumCurrency(values.filter((v) => v > 0)),
      outflows: sumCurrency(values.filter((v) => v < 0).map((v) => -v)),
      balance: projection.find((p) => p.day === until)!.balance,
    });
  }

  return (
    <div className="demo-stack">
      <FinanceHeader
        title={t('pages.finCashFlow.title')}
        icon="chart-line"
        withoutPeriod
        actions={
          <ChoiceGroup<Horizon>
            ariaLabel={tc("Projetar")}
            options={[
              { value: '30', label: t('pages.finCashFlow.texts.n30Days') },
              { value: '60', label: t('pages.finCashFlow.texts.n60Days') },
              { value: '90', label: t('pages.finCashFlow.texts.n90Days') },
            ]}
            value={horizon}
            onChange={setHorizon}
          />
        }
      >{t('pages.finCashFlow.texts.balanceLiquidAccounts')}{cash.map((c) => tc(c.name)).join(', ')}{t('pages.finCashFlow.texts.overLastDaysProjection', { PAST })}</FinanceHeader>

      {smallest.balance < 0 && (
        <Alert severity="danger" title={t('pages.finCashFlow.texts.cashGoesNegative', { value: dataBr(smallest.day) })}>{t('pages.finCashFlow.texts.projectionReaches')}{currency(smallest.balance)}{t('pages.finCashFlow.texts.bringReceiptsForwardPostpone')}</Alert>
      )}

      <StatGroup>
        <Stat label={t('pages.finCashFlow.texts.balanceToday')} icon="wallet" color="var(--chart-1)" value={currency(todayBalance)} />
        <Stat label={t('pages.finCashFlow.texts.expectedInflows')} icon="trending-up" color="var(--success-solid)" value={currency(entries)} description={t('pages.finCashFlow.texts.nextDays', { future })} />
        <Stat label={t('pages.finCashFlow.texts.expectedOutflows')} icon="trending-down" color="var(--danger-solid)" value={currency(outflows)} description={t('pages.finCashFlow.texts.nextDays', { future })} />
        <Stat
          label={t('pages.finCashFlow.texts.lowestExpectedBalance')}
          icon={smallest.balance < 0 ? 'circle-alert' : 'shield-check'}
          color={smallest.balance < 0 ? 'var(--danger-solid)' : 'var(--chart-3)'}
          value={currency(smallest.balance)}
          description={t('pages.finCashFlow.texts.ends', { value: dataBr(smallest.day), value2: currency(final, { cents: false }) })}
        />
      </StatGroup>

      <Card>
        <LineChart
          title={t('pages.finCashFlow.texts.dailyBalanceActualProjected')}
          description={t('pages.finCashFlow.texts.balanceTodayLowestExpected', { value: currency(todayBalance), value2: currency(smallest.balance), value3: dataBr(smallest.day) })}
          data={points}
          xAxis={{ key: 'day', type: 'date', label: t('pages.finCashFlow.texts.day') }}
          yAxis={{ format: (v) => currency(v, { compact: true }) }}
          series={[
            { key: 'actual', label: t('pages.finCashFlow.texts.actual'), color: 'var(--chart-1)' },
            { key: 'projected', label: t('pages.finCashFlow.texts.projected'), color: 'var(--chart-1)', dashed: true },
          ]}
          bands={[{ from: today, until: day(future), label: t('pages.finCashFlow.texts.projection') }]}
          references={smallest.balance < 0 ? [{ value: 0, label: t('pages.finCashFlow.texts.zeroLine') }] : undefined}
          points={false}
          area
          height={300}
        />
      </Card>

      <Card title={t('pages.finCashFlow.sections.weekWeek')} noBodyPadding>
        <Table<Week>
          label={t('pages.finCashFlow.texts.projectionWeek')}
          rows={weeks}
          columns={[
            {
              field: 'from',
              label: t('pages.finCashFlow.texts.week'),
              featured: true,
              format: (_v, s) => `${SHORT.format(toDate(s.from))} a ${SHORT.format(toDate(s.until))}`,
            },
            { field: 'entries', label: t('pages.finCashFlow.texts.inflows'), align: 'right', render: (s) => <Money value={s.entries} type={s.entries ? 'income' : 'neutral'} /> },
            { field: 'outflows', label: t('pages.finCashFlow.texts.outflows'), align: 'right', render: (s) => <Money value={s.outflows} type={s.outflows ? 'expense' : 'neutral'} /> },
            { field: 'balance', label: t('pages.finCashFlow.texts.endingBalance'), align: 'right', render: (s) => <Money value={s.balance} colorize={s.balance < 0} strong /> },
          ]}
        />
      </Card>
    </div>
  );
}
