import { useMemo, useState, type Key, type ReactNode } from 'react';
import type { TextKey } from '../i18n/types';
import { useT, type DemoTranslator } from '../i18n/useT';
import {
  RowAction,
  Button,
  PageHeader,
  ChoiceGroup,
  Table,
  fieldValue,
  useConfirm,
  useToast,
  type Column,
  type Sort,
} from '../../src';
import {
  CATEGORIES_TABLE,
  PAYMENTS_TABLE,
  CITIES_TABLE,
  STATES_TABLE,
  type Category,
  type PaymentMethod,
  type City,
  type State,
} from './data';
import { numberInLanguage } from '../i18n/formats';

const NUM = numberInLanguage();

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="demo-block">
      <h2 className="demo-block-title">{title}</h2>
      <div className="demo-block-body">{children}</div>
    </section>
  );
}

interface TableConfig<T> {
  title: string;
  /** Page header title in the dictionary (demo/i18n). */
  titleKey: TextKey;
  icon: string;
  /** Record name in the singular, for messages. */
  item: string;
  records: T[];
  columns: Column<T>[];
  /** Text identifying the record in toasts and confirmations. */
  describe: (row: T) => string;
  initialOrder: string;
}

const PCT = numberInLanguage({ minimumFractionDigits: 2, maximumFractionDigits: 2 });

const CATEGORIES = (t: DemoTranslator['t'], tc: DemoTranslator['tc']): TableConfig<Category> => ({
  title: t('pages.tables.texts.categories'),
  titleKey: 'pages.categories.title',
  icon: 'tags',
  item: 'categoria',
  records: CATEGORIES_TABLE,
  describe: (c) => tc(c.name),
  initialOrder: 'name',
  columns: [
    { field: 'code', label: t('pages.tables.texts.code'), sortable: true, width: '6rem' },
    { field: 'name', label: t('pages.tables.texts.category'), sortable: true, featured: true, format: (v) => tc(v as string) },
    { field: 'description', label: t('pages.tables.texts.description'), format: (v) => tc(v as string) },
    { field: 'products', label: t('pages.tables.texts.products'), sortable: true, align: 'right' },
    { field: 'active', label: t('pages.tables.texts.status'), format: (v) => (v ? t('pages.tables.texts.active') : t('pages.tables.texts.inactive')), severity: (c) => (c.active ? 'success' : 'neutral') },
  ],
});

const PAYMENTS = (t: DemoTranslator['t'], tc: DemoTranslator['tc']): TableConfig<PaymentMethod> => ({
  title: t('pages.tables.texts.paymentMethods'),
  titleKey: 'pages.paymentMethods.title',
  icon: 'credit-card',
  item: t('pages.tables.texts.paymentMethod'),
  records: PAYMENTS_TABLE,
  describe: (f) => tc(f.name),
  initialOrder: 'name',
  columns: [
    { field: 'name', label: t('pages.tables.texts.paymentMethod2'), sortable: true, featured: true, format: (v) => tc(v as string) },
    { field: 'type', label: t('pages.tables.texts.type'), sortable: true, format: (v) => tc(v as string), severity: (f) => (f.type === 'À vista' ? 'success' : 'info') },
    { field: 'fee', label: t('pages.tables.texts.fee'), sortable: true, align: 'right', format: (v) => `${PCT.format(v as number)}%` },
    { field: 'due', label: t('pages.tables.texts.settlement'), sortable: true, align: 'right', format: (v) => (v ? t('pages.tables.texts.dayS', { v: v as number }) : t('pages.tables.texts.instant')) },
  ],
});

const STATES = (t: DemoTranslator['t'], tc: DemoTranslator['tc']): TableConfig<State> => ({
  title: t('pages.tables.texts.states'),
  titleKey: 'pages.states.title',
  icon: 'map',
  item: 'estado',
  records: STATES_TABLE,
  describe: (e) => e.name,
  initialOrder: 'abbr',
  columns: [
    { field: 'abbr', label: t('pages.tables.texts.state'), sortable: true, featured: true, align: 'center', width: '5rem' },
    { field: 'name', label: t('pages.tables.texts.name'), sortable: true },
    { field: 'region', label: t('pages.tables.texts.region'), sortable: true, format: (v) => tc(v as string) },
    { field: 'capital', label: t('pages.tables.texts.capital'), sortable: true },
  ],
});

const CITIES = (t: DemoTranslator['t']): TableConfig<City> => ({
  title: t('pages.tables.texts.cities'),
  titleKey: 'pages.cities.title',
  icon: 'map-pin',
  item: 'cidade',
  records: CITIES_TABLE,
  describe: (c) => `${c.name}/${c.uf}`,
  initialOrder: 'name',
  columns: [
    { field: 'name', label: t('pages.tables.texts.city'), sortable: true, featured: true },
    { field: 'uf', label: t('pages.tables.texts.state'), sortable: true, align: 'center', width: '5rem' },
    { field: 'population', label: t('pages.tables.texts.population'), sortable: true, align: 'right', format: (v) => NUM.format(v as number) },
    { field: 'capital', label: t('pages.tables.texts.capital'), format: (v) => (v ? t('pages.tables.texts.yes') : t('pages.tables.texts.no')), severity: (c) => (c.capital ? 'info' : 'neutral') },
  ],
});

function TableExamples<T extends { id: number }>({ config }: { config: TableConfig<T> }) {
  const { t, tc } = useT();
  const toast = useToast();
  const confirm = useConfirm();
  const [records, setRecords] = useState(config.records);
  const [order, setOrder] = useState<Sort | null>({ field: config.initialOrder, direction: 'asc' });
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(5);
  const [singleSelect, setSingleSelect] = useState<Key[]>([]);
  const [multipleSelect, setMultipleSelect] = useState<Key[]>([]);
  const [state, setState] = useState('carregando');

  const sorted = useMemo(() => {
    if (!order) return records;
    return [...records].sort((a, b) => {
      const va = fieldValue(a, order.field);
      const vb = fieldValue(b, order.field);
      const r = typeof va === 'string' ? va.localeCompare(String(vb), 'pt-BR') : Number(va) - Number(vb);
      return order.direction === 'asc' ? r : -r;
    });
  }, [records, order]);

  const onSort = (field: string) =>
    setOrder((o) => (o?.field === field ? { field, direction: o.direction === 'asc' ? 'desc' : 'asc' } : { field, direction: 'asc' }));

  const remove = async (row: T) => {
    const ok = await confirm({
      title: t('pages.tables.texts.delete', { item: config.item }),
      message: t('pages.tables.texts.willPermanentlyRemoved', { value: config.describe(row) }),
      severity: 'danger',
      acceptLabel: tc('Excluir'),
      acceptIcon: 'trash-2',
    });
    if (!ok) return;
    setRecords((l) => l.filter((x) => x.id !== row.id));
    toast.success(t('pages.tables.texts.recordDeleted'), config.describe(row));
  };

  const selected = records.find((r) => r.id === singleSelect[0]);

  return (
    <>
      <Block title={t('pages.tables.sections.stripedSortingPaginationActions')}>
        <Table<T>
          label={tc(config.title)}
          rows={sorted.slice((page - 1) * size, page * size)}
          columns={config.columns}
          sort={order}
          onSort={onSort}
          actions={(l) => (
            <>
              <RowAction icon="pencil" label={t('pages.tables.texts.edit')} severity="accent" onClick={() => toast.info(t('pages.tables.texts.edit'), config.describe(l))} />
              <RowAction icon="trash-2" label={t('pages.tables.texts.delete2')} severity="danger" onClick={() => remove(l)} />
            </>
          )}
          emptyActions={<Button label={t('pages.tables.texts.restoreRecords')} severity="secondary" onClick={() => setRecords(config.records)} />}
          pagination={{
            total: sorted.length,
            page,
            size,
            optionsSize: [5, 10, 20],
            onPageChange: setPage,
            onSizeChange: (t) => {
              setSize(t);
              setPage(1);
            },
          }}
        />
      </Block>

      <Block title={t('pages.tables.sections.gridSingleSelection')}>
        <Table<T>
          appearance="grid"
          label={t('pages.tables.texts.singleSelection', { title: config.title })}
          rows={sorted.slice(0, 5)}
          columns={config.columns}
          selection="single"
          selected={singleSelect}
          onSelectionChange={setSingleSelect}
        />
        <span>{t('pages.tables.texts.selected')}{selected ? config.describe(selected) : 'nenhum'}</span>
      </Block>

      <Block title={t('pages.tables.sections.multipleSelectionClickableRow')}>
        <Table<T>
          label={t('pages.tables.texts.multipleSelection', { title: config.title })}
          rows={sorted.slice(0, 5)}
          columns={config.columns}
          selection="multiple"
          selected={multipleSelect}
          onSelectionChange={setMultipleSelect}
        />
        <span>{t('pages.tables.texts.selected2', { n: multipleSelect.length })}</span>
        <Table<T>
          label={t('pages.tables.texts.clickableRow', { title: config.title })}
          rows={sorted.slice(0, 3)}
          columns={config.columns}
          onRowClick={(l) => toast.info(t('pages.tables.texts.rowClicked'), config.describe(l))}
        />
      </Block>

      <Block title={t('pages.tables.sections.states')}>
        <ChoiceGroup
          label={t('pages.tables.texts.tableState')}
          value={state}
          onChange={setState}
          options={[
            { value: 'carregando', label: t('pages.tables.texts.loading') },
            { value: 'atualizando', label: t('pages.tables.texts.refreshing') },
            { value: 'erro', label: t('pages.tables.texts.error') },
            { value: 'vazio', label: t('pages.tables.texts.empty') },
          ]}
        />
        <Table<T>
          label={`${tc(config.title)} (${state})`}
          rows={state === 'vazio' ? [] : sorted.slice(0, 5)}
          columns={config.columns}
          loading={state === 'carregando'}
          refreshing={state === 'atualizando'}
          error={state === 'erro'}
          onReload={() => setState('atualizando')}
          emptyTitle={t('pages.tables.texts.noRecordsYet')}
          emptyDescription={t('pages.tables.texts.addFirstRecordGet')}
          emptyActions={<Button label={t('pages.tables.texts.add')} icon="plus" onClick={() => toast.info(t('pages.tables.texts.add'))} />}
        />
      </Block>
    </>
  );
}

export function TablesPage({ table }: { table: string }) {
  const toast = useToast();
  const { t, tc } = useT();
  const config = { categories: CATEGORIES(t, tc), payments: PAYMENTS(t, tc), states: STATES(t, tc), cities: CITIES(t) }[table] ?? CATEGORIES(t, tc);

  return (
    <div className="demo-stack">
      <PageHeader
        title={t(config.titleKey)}
        breadcrumb
        icon={config.icon}
        actions={<Button label={t('pages.tables.texts.add2')} icon="plus" onClick={() => toast.info(t('pages.tables.texts.add3', { item: config.item }))} />}
      />
      {/* `key` resets the state when switching tables. */}
      <TableExamples key={table} config={config as unknown as TableConfig<{ id: number }>} />
    </div>
  );
}
