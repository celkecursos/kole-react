import { useEffect, useMemo, useState, type Key } from 'react';
import {
  RowAction,
  Badge,
  Button,
  SelectField,
  TextField,
  PillFilter,
  Icon,
  Status,
  Table,
  Money,
  formatCurrency,
  normalize,
  periodLabel,
  useConfirm,
  useToast,
  type Sort,
} from '../../../../src';
import { COST_CENTERS, CONTACTS, type Transaction, type TransactionType } from './data';
import { FinanceHeader, CategoryIcon, dataBr, useTransactionEditor } from './common';
import { STATUSES, actions, categoria, categoriesOf, account, accountsOf, ofSpace, inRange, status, totals, useFinance, type Situacao } from './state';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

type TypeFilter = 'all' | TransactionType;
type StatusFilter = 'paid' | 'pending' | 'overdue';

interface Criteria {
  search: string;
  type: TypeFilter;
  account: string | null;
  category: string | null;
  status: StatusFilter | null;
  center: string | null;
  contact: string | null;
}

const EMPTY: Criteria = { search: '', type: 'all', account: null, category: null, status: null, center: null, contact: null };
const PER_PAGE = 15;

const inStatus = (f: StatusFilter, s: Situacao) => (f === 'paid' ? s === 'paid' || s === 'received' : f === 'overdue' ? s === 'overdue' : s === 'pending' || s === 'today' || s === 'overdue');

export function Entries() {
  const { t, language, tc } = useT();
  const { space, period, entries, initialFilter } = useFinance();
  const toast = useToast();
  const confirm = useConfirm();
  const open = useTransactionEditor();
  const company = space === 'business';
  // a filter requested by another screen (chart slice, account) applies on open
  const [f, setF] = useState<Criteria>(() => ({ ...EMPTY, ...initialFilter }));
  const [page, setPage] = useState(1);
  const [order, setOrder] = useState<Sort | null>({ field: 'date', direction: 'desc' });
  const [selected, setSelected] = useState<Key[]>([]);
  useEffect(() => {
    if (initialFilter) actions.filterRequest(null);
  }, [initialFilter]);
  // switching space resets the filters (accounts and categories are different)
  const [filterSpace, setFilterSpace] = useState(space);
  if (filterSpace !== space) {
    setFilterSpace(space);
    setF(EMPTY);
    setSelected([]);
    setPage(1);
  }

  const change = (p: Partial<Criteria>) => {
    setF((x) => ({ ...x, ...p }));
    setPage(1);
    setSelected([]);
  };

  const inPeriod = inRange(ofSpace(entries, space), period);
  const filtered = useMemo(() => {
    const term = normalize(f.search.trim());
    let l = inPeriod.filter(
      (x) =>
        (f.type === 'all' || x.type === f.type) &&
        (!f.account || x.account === f.account || x.targetAccount === f.account) &&
        (!f.category || x.category === f.category) &&
        (!f.status || inStatus(f.status, status(x))) &&
        (!f.center || x.costCenter === f.center) &&
        (!f.contact || x.contact === f.contact) &&
        (!term || normalize(`${tc(x.description)} ${tc(categoria(x.category)?.name) ?? ''} ${x.note ?? ''}`).includes(term)),
    );
    if (order) {
      const dir = order.direction === 'asc' ? 1 : -1;
      const key = (x: Transaction) => (order.field === 'value' ? (x.type === 'expense' ? -x.value : x.value) : order.field === 'description' ? normalize(x.description) : x.date);
      l = [...l].sort((a, b) => (key(a) > key(b) ? 1 : key(a) < key(b) ? -1 : 0) * dir);
    }
    return l;
  }, [inPeriod, f, order]);

  const sum = totals(filtered);
  const pending = filtered.filter((x) => !x.paid).length;
  const onThisPage = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const selectedRows = filtered.filter((x) => selected.includes(x.id));
  const filtering = JSON.stringify(f) !== JSON.stringify(EMPTY);

  const accounts = accountsOf(space);
  const categories = categoriesOf(space, f.type === 'income' || f.type === 'expense' ? f.type : undefined);

  const paySelected = () => {
    const ids = selectedRows.filter((x) => !x.paid).map((x) => x.id);
    actions.checkPaid(ids);
    toast.success(`${ids.length} ${ids.length === 1 ? tc('lançamento baixado') : tc('lançamentos baixados')}`);
    setSelected([]);
  };
  const deleteSelected = async () => {
    const n = selectedRows.length;
    const sim = await confirm.remove({ title: t('pages.finEntries.texts.delete', { n, v: n === 1 ? 'lançamento' : 'lançamentos' }), message: t('pages.finEntries.texts.theyLeaveBalancesReports'), acceptLabel: tc('Excluir') });
    if (!sim) return;
    actions.remove(selectedRows.map((x) => x.id));
    toast.success(`${n} ${n === 1 ? tc('lançamento excluído') : tc('lançamentos excluídos')}`);
    setSelected([]);
  };

  return (
    <div className="demo-stack">
      <FinanceHeader title={t('pages.finEntries.title')} icon="list" />

      <div className="fin-summary" aria-label={t('pages.finEntries.texts.summary', { value: periodLabel(period, { language }) })}>
        <div>{rich(t('pages.finEntries.texts.income'))}<Money value={sum.income} type="income" size="large" />
        </div>
        <div>{rich(t('pages.finEntries.texts.expenses'))}<Money value={sum.expenses} type="expense" size="large" />
        </div>
        <div>{rich(t('pages.finEntries.texts.result'))}<Money value={sum.balance} colorize sign size="large" />
        </div>
        <div>{rich(t('pages.finEntries.texts.pending'))}<strong className="fin-summary-n">{pending}</strong>
        </div>
      </div>

      <div className="fin-filters">
        <PillFilter<TypeFilter>
          label={t('pages.finEntries.texts.type')}
          value={f.type}
          onChange={(type) => change({ type, category: null })}
          options={[
            { value: 'all', label: t('pages.finEntries.texts.all') },
            { value: 'income', label: t('pages.finEntries.texts.income2') },
            { value: 'expense', label: t('pages.finEntries.texts.expenses2') },
            { value: 'transfer', label: t('pages.finEntries.texts.transfers') },
          ]}
        />
        <div className="fin-filters-fields">
          <TextField icon="search" aria-label={t('pages.finEntries.texts.searchTransactions')} placeholder={t('pages.finEntries.texts.searchDescription')} value={f.search} onChange={(search) => change({ search })} />
          <SelectField aria-label={t('pages.finEntries.texts.account')} placeholder={t('pages.finEntries.texts.allAccounts')} clearButton options={accounts.map((c) => ({ value: c.id, label: tc(c.name) }))} value={f.account} onChange={(v) => change({ account: v })} />
          {f.type !== 'transfer' && (
            <SelectField aria-label={t('pages.finEntries.texts.category')} placeholder={t('pages.finEntries.texts.allCategories')} clearButton withSearch options={categories.map((c) => ({ value: c.id, label: tc(c.name) }))} value={f.category} onChange={(v) => change({ category: v })} />
          )}
          <SelectField<StatusFilter>
            aria-label={t('pages.finEntries.texts.status')}
            placeholder={t('pages.finEntries.texts.anyStatus')}
            clearButton
            options={[
              { value: 'paid', label: t('pages.finEntries.texts.paidReceived') },
              { value: 'pending', label: t('pages.finEntries.texts.pending2') },
              { value: 'overdue', label: t('pages.finEntries.texts.overdue') },
            ]}
            value={f.status}
            onChange={(v) => change({ status: v })}
          />
          {company && (
            <>
              <SelectField aria-label={t('pages.finEntries.texts.costCenter')} placeholder={t('pages.finEntries.texts.allCenters')} clearButton options={COST_CENTERS.map((c) => ({ value: c.id, label: tc(c.name) }))} value={f.center} onChange={(v) => change({ center: v })} />
              <SelectField aria-label={t('pages.finEntries.texts.customerSupplier')} placeholder={t('pages.finEntries.texts.customersSuppliers')} clearButton withSearch options={CONTACTS.map((c) => ({ value: c.id, label: tc(c.name) }))} value={f.contact} onChange={(v) => change({ contact: v })} />
            </>
          )}
          {filtering && <Button label={t('pages.finEntries.texts.clear')} icon="funnel-x" appearance="text" severity="secondary" onClick={() => change(EMPTY)} />}
        </div>
      </div>

      {selectedRows.length > 0 && (
        <div className="fin-selection" role="region" aria-label={t('pages.finEntries.texts.actionsSelected')}>
          <span>
            <strong>{selectedRows.length}</strong>{t('pages.finEntries.texts.selected')}<Money value={totals(selectedRows).balance} colorize sign strong />
          </span>
          <Button label={t('pages.finEntries.texts.markPaid')} icon="check" severity="success" size="small" disabled={selectedRows.every((x) => x.paid)} onClick={paySelected} />
          <Button label={t('pages.finEntries.texts.delete2')} icon="trash-2" severity="danger" appearance="outline" size="small" onClick={deleteSelected} />
          <Button label={t('pages.finEntries.texts.deselect')} appearance="text" severity="secondary" size="small" onClick={() => setSelected([])} />
        </div>
      )}

      <Table<Transaction>
        label={t('pages.finEntries.texts.transactions', { value: periodLabel(period, { language }) })}
        className="fin-table"
        rows={onThisPage}
        selection="multiple"
        selected={selected}
        onSelectionChange={setSelected}
        onRowClick={open}
        sort={order}
        onSort={(field) => setOrder((o) => (o?.field === field ? { field, direction: o.direction === 'asc' ? 'desc' : 'asc' } : { field, direction: field === 'description' ? 'asc' : 'desc' }))}
        columns={[
          { field: 'date', label: t('pages.finEntries.texts.date'), sortable: true, width: '7rem', format: (v) => dataBr(v as string) },
          {
            field: 'description',
            label: t('pages.finEntries.texts.description'),
            sortable: true,
            render: (l) => {
              const cat = categoria(l.category);
              const contact = CONTACTS.find((c) => c.id === l.contact);
              return (
                <span className="fin-cell-desc">
                  <CategoryIcon category={cat} transfer={l.type === 'transfer'} />
                  <span>
                    <strong>{tc(l.description)}</strong>
                    <small>
                      {l.type === 'transfer' ? `${tc(account(l.account)?.name)} → ${tc(account(l.targetAccount)?.name)}` : tc(cat?.name)}
                      {contact && ` · ${tc(contact.name)}`}
                      {l.installment && (
                        <Badge color="neutral" appearance="soft">
                          {l.installment.number}/{l.installment.total}
                        </Badge>
                      )}
                      {l.recurring && <Icon icon="repeat" className="fin-recurring" />}
                    </small>
                  </span>
                </span>
              );
            },
          },
          { field: 'account', label: t('pages.finEntries.texts.account'), format: (_v, l) => (l.type === 'transfer' ? '—' : tc(account(l.account)?.name)) },
          {
            field: 'paid',
            label: t('pages.finEntries.texts.status'),
            render: (l) => {
              const s = STATUSES[status(l)];
              return <Status label={tc(s.label)} severity={s.severity} icon={s.icon} />;
            },
          },
          { field: 'value', label: t('pages.finEntries.texts.amount'), sortable: true, align: 'right', render: (l) => <Money value={l.value} type={l.type === 'transfer' ? 'neutral' : l.type} strong /> },
        ]}
        actions={(l) =>
          !l.paid ? (
            <RowAction
              icon="check"
              label={l.type === 'income' ? t('pages.finEntries.texts.markReceived') : t('pages.finEntries.texts.markPaid')}
              severity="primary"
              onClick={(e) => {
                e.stopPropagation();
                actions.checkPaid([l.id]);
                toast.success(l.type === 'income' ? t('pages.finEntries.texts.receiptRecorded') : t('pages.finEntries.texts.paymentRecorded'), `${tc(l.description)} · ${formatCurrency(l.value, { language })}`);
              }}
            />
          ) : (
            <RowAction
              icon="pencil"
              label={t('pages.finEntries.texts.edit')}
              severity="primary"
              onClick={(e) => {
                e.stopPropagation();
                open(l);
              }}
            />
          )
        }
        emptyTitle={filtering ? t('pages.finEntries.texts.nothingMatchesTheseFilters') : t('pages.finEntries.texts.noTransactionsPeriod')}
        emptyDescription={filtering ? t('pages.finEntries.texts.changeFiltersPeriod') : t('pages.finEntries.texts.recordIncomeExpenseGet')}
        emptyIcon="receipt"
        emptyActions={filtering ? <Button label={t('pages.finEntries.texts.clearFilters')} severity="secondary" onClick={() => change(EMPTY)} /> : <Button label={t('pages.finEntries.texts.newExpense')} icon="plus" onClick={() => open('expense')} />}
        pagination={filtered.length > PER_PAGE ? { total: filtered.length, page, size: PER_PAGE, onPageChange: setPage } : undefined}
      />
    </div>
  );
}
