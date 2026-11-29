import { useMemo, useState, type Key } from 'react';
import {
  RowAction,
  Button,
  PageHeader,
  SelectField,
  TextField,
  FilterBar,
  Table,
  useConfirm,
  useToast,
  type Sort,
} from '../../src';
import { PAYMENT_OPTIONS, STATUS_OPTIONS, ORDERS, SEVERITY, type Order } from './data';
import { useT } from '../i18n/useT';
import { activeLocale, numberInLanguage } from '../i18n/formats';

const BRL = numberInLanguage({ style: 'currency', currency: 'BRL' });
const DATA = (iso: unknown) => new Date(`${iso}T00:00`).toLocaleDateString(activeLocale());

interface Criteria {
  customer: string;
  payment: string | null;
  status: string | null;
}
const EMPTY: Criteria = { customer: '', payment: null, status: null };

export function ListingPage({ navigate }: { navigate: (r: string) => void }) {
  const { t, tc } = useT();
  const toast = useToast();
  const confirm = useConfirm();
  const [draft, setDraft] = useState<Criteria>(EMPTY);
  const [applied, setApplied] = useState<Criteria>(EMPTY);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [order, setOrder] = useState<Sort | null>({ field: 'number', direction: 'desc' });
  const [selected, setSelected] = useState<Key[]>([]);
  const [records, setRecords] = useState(ORDERS);

  const filtered = useMemo(() => {
    let l = records.filter(
      (c) =>
        (!applied.customer || `${c.customer} ${c.number}`.toLowerCase().includes(applied.customer.toLowerCase())) &&
        (!applied.payment || c.payment === applied.payment) &&
        (!applied.status || c.status === applied.status),
    );
    if (order) {
      const k = order.field as keyof Order;
      l = [...l].sort((a, b) => (a[k] > b[k] ? 1 : a[k] < b[k] ? -1 : 0) * (order.direction === 'asc' ? 1 : -1));
    }
    return l;
  }, [records, applied, order]);

  const currentPage = filtered.slice((page - 1) * size, page * size);
  const changed = JSON.stringify(draft) !== JSON.stringify(applied);

  const search = (c = draft) => {
    setApplied(c);
    setDraft(c);
    setPage(1);
  };

  const chips = [
    applied.customer && { field: t('pages.orders.texts.customer'), label: applied.customer, onRemove: () => search({ ...applied, customer: '' }) },
    applied.payment && { field: t('pages.orders.texts.payment'), label: tc(applied.payment), onRemove: () => search({ ...applied, payment: null }) },
    applied.status && { field: t('pages.orders.texts.status'), label: tc(applied.status), onRemove: () => search({ ...applied, status: null }) },
  ].filter(Boolean) as { field: string; label: string; onRemove: () => void }[];

  const remove = async (c: Order) => {
    const ok = await confirm.remove({ title: t('pages.orders.texts.deleteOrder'), message: t('pages.orders.texts.orderWillPermanentlyRemoved', { number: c.number, customer: c.customer }), acceptLabel: tc('Excluir') });
    if (!ok) return;
    setRecords((l) => l.filter((x) => x.id !== c.id));
    toast.success(t('pages.orders.texts.orderDeleted'), c.number);
  };

  return (
    <div className="demo-stack">
      <PageHeader
        title={t('pages.orders.title')}
        breadcrumb
        icon="shopping-cart"
        actions={
          <>
            {selected.length > 0 && (
              <Button label={t('pages.orders.texts.export', { n: selected.length })} icon="download" severity="secondary" onClick={() => toast.info(t('pages.orders.texts.exportStarted'))} />
            )}
            <Button label={t('pages.orders.texts.newOrder')} icon="plus" onClick={() => navigate('/orders/new')} />
          </>
        }
      />

      <FilterBar
        onSearch={() => search()}
        onClear={() => search(EMPTY)}
        changed={changed}
        applied={chips}
      >
        <TextField variant="inline" label={t('pages.orders.texts.customer')} placeholder={t('pages.orders.texts.nameOrderNo')} value={draft.customer} onChange={(customer) => setDraft({ ...draft, customer })} />
        <SelectField variant="inline" label={t('pages.orders.texts.payment')} placeholder={t('pages.orders.texts.all')} options={PAYMENT_OPTIONS.map((o) => ({ ...o, label: tc(o.label) }))} value={draft.payment} onChange={(payment) => setDraft({ ...draft, payment })} clearButton />
        <SelectField variant="inline" label={t('pages.orders.texts.status')} placeholder={t('pages.orders.texts.all2')} options={STATUS_OPTIONS.map((o) => ({ ...o, label: tc(o.label) }))} value={draft.status} onChange={(status) => setDraft({ ...draft, status })} clearButton />
      </FilterBar>

      <Table<Order>
        label={t('pages.orders.texts.orders')}
        rows={currentPage}
        selection="multiple"
        selected={selected}
        onSelectionChange={setSelected}
        sort={order}
        onSort={(field) =>
          setOrder((o) => (o?.field === field ? { field, direction: o.direction === 'asc' ? 'desc' : 'asc' } : { field, direction: 'asc' }))
        }
        actions={(c) => (
          <>
            <RowAction icon="eye" label={t('pages.orders.texts.view')} severity="primary" onClick={() => toast.info(c.number, c.customer)} />
            <RowAction icon="pencil" label={t('pages.orders.texts.edit')} severity="accent" onClick={() => navigate('/orders/new')} />
            <RowAction icon="trash-2" label={t('pages.orders.texts.delete')} severity="danger" onClick={() => remove(c)} />
          </>
        )}
        columns={[
          { field: 'number', label: t('pages.orders.texts.order'), sortable: true, featured: true, width: '9.5rem' },
          { field: 'customer', label: t('pages.orders.texts.customer'), sortable: true },
          { field: 'uf', label: t('pages.orders.texts.state'), align: 'center' },
          { field: 'items', label: t('pages.orders.texts.items'), sortable: true, align: 'right' },
          { field: 'total', label: t('pages.orders.texts.total'), sortable: true, align: 'right', format: (v) => BRL.format(v as number) },
          { field: 'payment', label: t('pages.orders.texts.payment'), format: (v) => tc(v as string) },
          { field: 'delivery', label: t('pages.orders.texts.delivery'), sortable: true, format: DATA },
          { field: 'status', label: t('pages.orders.texts.status'), format: (v) => tc(v as string), severity: (c) => SEVERITY[c.status] },
        ]}
        emptyDescription={t('pages.orders.texts.adjustFiltersSearchAgain')}
        emptyActions={<Button label={t('pages.orders.texts.clearFilters')} severity="secondary" onClick={() => search(EMPTY)} />}
        pagination={{
          total: filtered.length,
          page,
          size,
          onPageChange: setPage,
          onSizeChange: (t) => {
            setSize(t);
            setPage(1);
          },
        }}
      />
    </div>
  );
}
