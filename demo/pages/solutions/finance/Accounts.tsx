import type { CSSProperties } from 'react';
import { Button, Card, Stat, StatGroup, Sparkline, Progress, Money, formatCurrency, formatPercent, sumCurrency, useToast } from '../../../../src';
import { day, today, type Account } from './data';
import { FinanceHeader, AccountIcon, ACCOUNT_TYPE, dataBr, useTransactionEditor, useCurrency } from './common';
import { actions, accountsOf, ofSpace, accountBalance, useFinance } from './state';
import { ROUTES } from './routes';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

/** Next date with day `d` (today counts). */
function nextDay(d: number): string {
  const h = today();
  const thisMonth = new Date(h.getFullYear(), h.getMonth(), d);
  return day(Math.round(((thisMonth >= h ? thisMonth : new Date(h.getFullYear(), h.getMonth() + 1, d)).getTime() - h.getTime()) / 86_400_000));
}

/** The drawn card: bank, last digits and holder. Decorative (the information is next to it, as text). */
function CreditCard({ account, holder }: { account: Account; holder: string }) {
  const { tc } = useT();
  return (
    <div className="fin-card" style={{ '--fin-cor': account.color } as CSSProperties} aria-hidden="true">
      <div className="fin-card-top">
        <strong>{tc(account.institution)}</strong>
        <span className="fin-card-chip" />
      </div>
      <div className="fin-card-number">•••• •••• •••• {account.final}</div>
      <div className="fin-card-base">
        <span>{holder}</span>
        <span className="fin-card-flag">
          <i />
          <i />
        </span>
      </div>
    </div>
  );
}

export function Accounts({ navigate }: { navigate: (r: string) => void }) {
  const { t, language, tc } = useT();
  const { space, entries } = useFinance();
  const currency = useCurrency();
  const toast = useToast();
  const open = useTransactionEditor();
  const all = ofSpace(entries, space);
  const accounts = accountsOf(space);
  const bank = accounts.filter((c) => c.type !== 'card');
  const cards = accounts.filter((c) => c.type === 'card');
  const balances = new Map(accounts.map((c) => [c.id, accountBalance(c, all)]));
  const available = sumCurrency(bank.filter((c) => c.type !== 'investment').map((c) => balances.get(c.id)!));
  const invested = sumCurrency(bank.filter((c) => c.type === 'investment').map((c) => balances.get(c.id)!));
  const invoices = sumCurrency(cards.map((c) => Math.max(0, -balances.get(c.id)!)));
  const limit = sumCurrency(cards.map((c) => c.limit ?? 0));
  const holder = space === 'business' ? 'ESTÚDIO AURORA' : 'GABRIELLY R. SILVA';

  const statement = (c: Account) => {
    actions.filterRequest({ account: c.id });
    navigate(ROUTES.entries);
  };

  return (
    <div className="demo-stack">
      <FinanceHeader
        title={t('pages.finAccounts.title')}
        icon="landmark"
        withoutPeriod
        actions={<Button label={t('pages.finAccounts.texts.newAccount')} icon="plus" onClick={() => toast.info(t('pages.finAccounts.texts.newAccount'), t('pages.finAccounts.texts.accountCardRegistrationWould'))} />}
      />

      <StatGroup>
        <Stat label={t('pages.finAccounts.texts.available')} icon="wallet" color="var(--chart-1)" value={currency(available)} description={t('pages.finAccounts.texts.accountsSavingsCash')} />
        <Stat label={t('pages.finAccounts.texts.invested')} icon="trending-up" color="var(--chart-3)" value={currency(invested)} description={t('pages.finAccounts.texts.liquidInvestments')} />
        <Stat label={t('pages.finAccounts.texts.openStatements')} icon="credit-card" color="var(--warning-solid)" value={currency(invoices)} description={`${cards.length} ${cards.length === 1 ? tc('cartão') : tc('cartões')}`} />
        <Stat label={t('pages.finAccounts.texts.availableLimit')} icon="shield-check" color="var(--success-solid)" value={currency(Math.max(0, limit - invoices))} description={t('pages.finAccounts.texts.of', { value: currency(limit, { cents: false }) })} />
      </StatGroup>

      <h2 className="fin-title-section">{t('pages.finAccounts.texts.accounts')}</h2>
      <div className="fin-grid fin-grid--accounts">
        {bank.map((c) => {
          // balance of each of the last 30 days: the shape of the trend
          const series = Array.from({ length: 30 }, (_, i) => accountBalance(c, all, day(i - 29)));
          const balance = balances.get(c.id)!;
          const month = series[0] ? ((balance - series[0]) / Math.abs(series[0])) * 100 : 0;
          return (
            <Card key={c.id} className="fin-account">
              <div className="fin-account-top">
                <AccountIcon account={c} />
                <div>
                  <strong>{tc(c.name)}</strong>
                  <small>
                    {tc(c.institution)} · {tc(ACCOUNT_TYPE[c.type])}
                  </small>
                </div>
              </div>
              <Money value={balance} size="accent" colorize={balance < 0} />
              <small className="fin-account-var">{formatPercent(month, { sign: true , language })}{t('pages.finAccounts.texts.n30Days')}</small>
              <Sparkline values={series} className="fin-account-mini" />
              <div className="fin-account-actions">
                <Button label={t('pages.finAccounts.texts.statement')} icon="list" size="small" appearance="outline" severity="secondary" onClick={() => statement(c)} />
                <Button
                  label={t('pages.finAccounts.texts.transfer')}
                  icon="arrow-left-right"
                  size="small"
                  appearance="text"
                  severity="secondary"
                  onClick={() => open('transfer', { account: c.id, paid: true, description: t('pages.finAccounts.texts.transfer2') })}
                />
              </div>
            </Card>
          );
        })}
      </div>

      <h2 className="fin-title-section">{t('pages.finAccounts.texts.creditCards')}</h2>
      <div className="fin-grid fin-grid--cards">
        {cards.map((c) => {
          const invoice = Math.max(0, -balances.get(c.id)!);
          const used = c.limit ? invoice / c.limit : 0;
          const pending = all.find((l) => l.type === 'transfer' && l.targetAccount === c.id && !l.paid);
          return (
            <Card key={c.id} className="fin-card-card">
              <CreditCard account={c} holder={holder} />
              <div className="fin-card-info">
                <div>{rich(t('pages.finAccounts.texts.currentStatement'))}<Money value={invoice} size="accent" />
                </div>
                <Progress
                  value={Math.min(100, used * 100)}
                  height="sm"
                  color={used > 0.9 ? 'danger' : used > 0.7 ? 'warning' : 'primary'}
                  label={t('pages.finAccounts.texts.limitUsed', { value: formatPercent(used * 100, { decimals: 0 , language }) })}
                />
                <div className="fin-card-limit">
                  <span>{t('pages.finAccounts.texts.used')}<Money value={invoice} />
                  </span>
                  <span>{t('pages.finAccounts.texts.limit')}<Money value={c.limit ?? 0} cents={false} />
                  </span>
                </div>
                <dl className="fin-card-dates">
                  <div>
                    <dt>{t('pages.finAccounts.texts.closes')}</dt>
                    <dd>{dataBr(nextDay(c.closing ?? 1))}</dd>
                  </div>
                  <div>
                    <dt>{t('pages.finAccounts.texts.due')}</dt>
                    <dd>{dataBr(pending?.date ?? nextDay(c.due ?? 10))}</dd>
                  </div>
                </dl>
                <div className="fin-account-actions">
                  {pending ? (
                    <Button
                      label={t('pages.finAccounts.texts.payStatement', { value: currency(pending.value) })}
                      icon="check"
                      size="small"
                      onClick={() => {
                        actions.checkPaid([pending.id]);
                        toast.success(t('pages.finAccounts.texts.statementPaid'), `${tc(c.name)} · ${formatCurrency(pending.value, { language })}`);
                      }}
                    />
                  ) : (
                    <Button
                      label={t('pages.finAccounts.texts.payStatement2')}
                      icon="check"
                      size="small"
                      disabled={invoice === 0}
                      onClick={() => open('transfer', { account: bank[0].id, targetAccount: c.id, value: invoice, paid: true, description: t('pages.finAccounts.texts.statement2', { name: c.name }) })}
                    />
                  )}
                  <Button label={t('pages.finAccounts.texts.purchases')} icon="list" size="small" appearance="outline" severity="secondary" onClick={() => statement(c)} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
