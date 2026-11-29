import { useState } from 'react';
import { Button, Card, ChoiceGroup, PillFilter, Stat, StatGroup, Status, Money, EmptyState, daysBetween, formatCurrency, toDate, sumCurrency, useToast } from '../../../../src';
import { CONTACTS, today, type Transaction } from './data';
import { FinanceHeader, CategoryIcon, useTransactionEditor, useCurrency } from './common';
import { STATUSES, actions, receivable, categoria, account, ofSpace, qtdLancamentos, status, useFinance, paysItself } from './state';
import { useT } from '../../../i18n/useT';

type Side = 'pay' | 'receive';
type TimeWindow = 'overdue' | 'today' | 'week' | 'month' | 'all';

const WINDOWS: { value: TimeWindow; label: string; until?: number; from?: number }[] = [
  { value: 'overdue', label: 'Atrasados', until: -1 },
  { value: 'today', label: 'Hoje', from: 0, until: 0 },
  { value: 'week', label: 'Próximos 7 dias', until: 7 },
  { value: 'month', label: 'Próximos 30 dias', until: 30 },
  { value: 'all', label: 'Todos' },
];

const inTimeWindow = (j: TimeWindow, days: number) => {
  const x = WINDOWS.find((o) => o.value === j)!;
  return (x.from === undefined || days >= x.from) && (x.until === undefined || days <= x.until);
};

export function PayablesReceivables() {
  const { t, language, tc } = useT();
  const { space, entries } = useFinance();
  const currency = useCurrency();
  const toast = useToast();
  const open = useTransactionEditor();
  const [sideName, setSide] = useState<Side>('pay');
  const [timeWindow, setTimeWindow] = useState<TimeWindow>('month');
  const now = today();

  const pending = ofSpace(entries, space).filter((l) => !l.paid && paysItself(l));
  const ofSide = pending.filter((l) => (sideName === 'receive' ? receivable(l) : !receivable(l)));
  const days = (l: Transaction) => daysBetween(now, l.date);
  const sum = (list: Transaction[]) => sumCurrency(list.map((l) => l.value));
  const count = (j: TimeWindow) => ofSide.filter((l) => inTimeWindow(j, days(l)));
  const visibleItems = count(timeWindow);

  // groups: one per date (overdue ones together at the top)
  const groups: { key: string; title: string; items: Transaction[]; overdue?: boolean }[] = [];
  for (const l of visibleItems) {
    const overdue = days(l) < 0;
    const key = overdue ? 'overdue' : l.date;
    let g = groups.find((x) => x.key === key);
    if (!g) {
      const d = days(l);
      const name = overdue ? tc('Atrasados') : d === 0 ? tc('Hoje') : d === 1 ? tc('Amanhã') : new Intl.DateTimeFormat(language, { weekday: 'long', day: 'numeric', month: 'long' }).format(toDate(l.date));
      g = { key, title: name[0].toUpperCase() + name.slice(1), items: [], overdue };
      groups.push(g);
    }
    g.items.push(l);
  }

  const download = (l: Transaction) => {
    actions.checkPaid([l.id]);
    toast.success(l.type === 'income' ? t('pages.finPayables.texts.receiptRecorded') : t('pages.finPayables.texts.paymentRecorded'), `${tc(l.description)} · ${formatCurrency(l.value, { language })}`);
  };

  const payTotal = sum(pending.filter((l) => !receivable(l) && days(l) <= 30));
  const receiveTotal = sum(pending.filter((l) => receivable(l) && days(l) <= 30));

  return (
    <div className="demo-stack">
      <FinanceHeader title={t('pages.finPayables.title')} icon="calendar-range" withoutPeriod />

      <ChoiceGroup<Side>
        ariaLabel={tc("Mostrar")}
        className="fin-side"
        options={[
          { value: 'pay', label: t('pages.finPayables.texts.payable', { value: currency(payTotal, { cents: false }) }) },
          { value: 'receive', label: t('pages.finPayables.texts.receivable', { value: currency(receiveTotal, { cents: false }) }) },
        ]}
        value={sideName}
        onChange={setSide}
      />

      <StatGroup>
        <Stat label={t('pages.finPayables.texts.overdue')} icon="circle-alert" color="var(--danger-solid)" value={currency(sum(count('overdue')))} description={qtdLancamentos(count('overdue').length, tc)} onClick={() => setTimeWindow('overdue')} />
        <Stat label={t('pages.finPayables.texts.dueToday')} icon="clock" color="var(--warning-solid)" value={currency(sum(count('today')))} description={qtdLancamentos(count('today').length, tc)} onClick={() => setTimeWindow('today')} />
        <Stat label={t('pages.finPayables.texts.next7Days')} icon="calendar" color="var(--info-solid)" value={currency(sum(count('week').filter((l) => days(l) >= 0)))} description={qtdLancamentos(count('week').filter((l) => days(l) >= 0).length, tc)} onClick={() => setTimeWindow('week')} />
        <Stat label={t('pages.finPayables.texts.next30Days')} icon="calendar-range" color="var(--chart-1)" value={currency(sum(count('month').filter((l) => days(l) >= 0)))} description={qtdLancamentos(count('month').filter((l) => days(l) >= 0).length, tc)} onClick={() => setTimeWindow('month')} />
      </StatGroup>

      <PillFilter<TimeWindow>
        label={t('pages.finPayables.texts.dueDate')}
        layout="scroll"
        value={timeWindow}
        onChange={setTimeWindow}
        options={WINDOWS.map((j) => ({ value: j.value, label: `${tc(j.label)} (${count(j.value).length})` }))}
      />

      <Card noBodyPadding>
        {groups.length === 0 ? (
          <EmptyState
            title={sideName === 'pay' ? t('pages.finPayables.texts.nothingPayHere') : t('pages.finPayables.texts.nothingReceiveHere')}
            description={t('pages.finPayables.texts.noPendingTransactionsDue')}
            icon="circle-check"
          >
            <Button label={sideName === 'pay' ? t('pages.finPayables.texts.newExpense') : t('pages.finPayables.texts.newIncome')} icon="plus" onClick={() => open(sideName === 'pay' ? 'expense' : 'income', { paid: false })} />
          </EmptyState>
        ) : (
          groups.map((g) => (
            <section key={g.key} className="fin-group" aria-labelledby={`fin-g-${g.key}`}>
              <header className={`fin-group-head${g.overdue ? ' is-atrasado' : ''}`}>
                <h3 id={`fin-g-${g.key}`}>{tc(g.title)}</h3>
                <span>
                  {g.items.length} · <Money value={sum(g.items)} strong />
                </span>
              </header>
              <ul className="fin-rows">
                {g.items.map((l) => {
                  const s = STATUSES[status(l)];
                  const contact = CONTACTS.find((c) => c.id === l.contact);
                  const d = days(l);
                  return (
                    <li key={l.id} className="fin-line">
                      <CategoryIcon category={categoria(l.category)} transfer={l.type === 'transfer'} />
                      <button type="button" className="fin-line-text" onClick={() => open(l)}>
                        <strong>{tc(l.description)}</strong>
                        <small>
                          {[l.type === 'transfer' ? tc('Pagamento de fatura') : categoria(l.category)?.name, contact?.name, account(l.account)?.name].filter(Boolean).join(' · ')}
                          {l.installment && ` · ${t('pages.finPayables.texts.installment', { number: l.installment.number, total: l.installment.total })}`}
                        </small>
                      </button>
                      {d < 0 && <Status label={t('pages.finPayables.texts.for', { label: s.label, v: -d, v2: d === -1 ? 'dia' : 'dias' })} severity={s.severity} icon={s.icon} className="fin-line-status" />}
                      <Money value={l.value} type={sideName === 'receive' ? 'income' : 'expense'} strong />
                      <Button label={sideName === 'receive' ? t('pages.finPayables.texts.receive') : t('pages.finPayables.texts.pay')} icon="check" size="small" appearance="soft" severity="success" onClick={() => download(l)} aria-label={`${sideName === 'receive' ? tc('Receber') : tc('Pagar')} ${tc(l.description)}`} />
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </Card>
    </div>
  );
}
