import { useMemo, useState } from 'react';
import {
  Button,
  PageHeader,
  Details,
  Dialog,
  Status,
  Table,
  useConfirm,
  useToast,
  fieldValue,
  type Sort,
} from '../../src';
import { CATEGORIES_TABLE, type Category } from './data';
import { useT } from '../i18n/useT';

/** Table template with BUTTONS (text + icon) in the actions, instead of icons only. */
export function ButtonsTablePage() {
  const { t, tc } = useT();
  const toast = useToast();
  const confirm = useConfirm();
  const [records, setRecords] = useState(CATEGORIES_TABLE);
  const [order, setOrder] = useState<Sort | null>({ field: 'name', direction: 'asc' });
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(5);
  const [viewing, setViewing] = useState<Category | null>(null);

  const sorted = useMemo(() => {
    if (!order) return records;
    return [...records].sort((a, b) => {
      const va = fieldValue(a, order.field);
      const vb = fieldValue(b, order.field);
      const r = typeof va === 'string' ? va.localeCompare(String(vb), 'pt-BR') : Number(va) - Number(vb);
      return order.direction === 'asc' ? r : -r;
    });
  }, [records, order]);

  const remove = async (c: Category) => {
    const ok = await confirm.remove({ title: t('pages.buttonsTable.texts.deleteCategory'), message: t('pages.buttonsTable.texts.willPermanentlyDeleted', { name: c.name }), acceptLabel: tc('Apagar') });
    if (!ok) return;
    setRecords((l) => l.filter((x) => x.id !== c.id));
    toast.success(t('pages.buttonsTable.texts.categoryDeleted'), tc(c.name));
  };

  return (
    <div className="demo-stack">
      <PageHeader
        title={t('pages.buttonsTable.title')}
        icon="table"
        breadcrumb
        actions={<Button label={t('pages.buttonsTable.texts.newCategory')} icon="plus" onClick={() => toast.info(t('pages.buttonsTable.texts.newCategory'))} />}
      />

      <Table<Category>
        label={t('pages.buttonsTable.texts.categories')}
        rows={sorted.slice((page - 1) * size, page * size)}
        sort={order}
        onSort={(field) =>
          setOrder((o) => (o?.field === field ? { field, direction: o.direction === 'asc' ? 'desc' : 'asc' } : { field, direction: 'asc' }))
        }
        actions={(c) => (
          <>
            <Button label={t('pages.buttonsTable.texts.view')} icon="eye" appearance="soft" size="small" format="rectangle" onClick={() => setViewing(c)} />
            <Button
              label={t('pages.buttonsTable.texts.edit')}
              icon="pencil"
              severity="accent"
              appearance="soft"
              size="small"
              format="rectangle"
              onClick={() => toast.info(t('pages.buttonsTable.texts.edit'), tc(c.name))}
            />
            <Button label={t('pages.buttonsTable.texts.delete')} icon="trash-2" severity="danger" appearance="soft" size="small" format="rectangle" onClick={() => remove(c)} />
          </>
        )}
        columns={[
          { field: 'code', label: t('pages.buttonsTable.texts.code'), sortable: true, width: '6rem' },
          { field: 'name', label: t('pages.buttonsTable.texts.category'), sortable: true, featured: true, format: (v) => tc(v as string) },
          { field: 'description', label: t('pages.buttonsTable.texts.description'), format: (v) => tc(v as string) },
          { field: 'products', label: t('pages.buttonsTable.texts.products'), sortable: true, align: 'right' },
          { field: 'active', label: t('pages.buttonsTable.texts.status'), format: (v) => (v ? tc('Ativa') : tc('Inativa')), severity: (c) => (c.active ? 'success' : 'neutral') },
        ]}
        emptyTitle={t('pages.buttonsTable.texts.noCategories')}
        emptyActions={<Button label={t('pages.buttonsTable.texts.restoreCategories')} severity="secondary" onClick={() => setRecords(CATEGORIES_TABLE)} />}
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

      <Dialog
        open={!!viewing}
        onClose={() => setViewing(null)}
        title={t('pages.buttonsTable.texts.viewCategory')}
        icon="tags"
        size="small"
        footer={
          <>
            <Button label={t('pages.buttonsTable.texts.close')} severity="secondary" onClick={() => setViewing(null)} />
            <Button
              label={t('pages.buttonsTable.texts.edit')}
              icon="pencil"
              severity="accent"
              onClick={() => {
                toast.info(t('pages.buttonsTable.texts.edit'), tc(viewing?.name));
                setViewing(null);
              }}
            />
          </>
        }
      >
        {viewing && (
          <div className="demo-grid">
            <Details label={t('pages.buttonsTable.texts.code')} value={viewing.code} />
            <Details label={t('pages.buttonsTable.texts.category')} value={viewing.name} />
            <Details label={t('pages.buttonsTable.texts.products')} value={viewing.products} />
            <Details label={t('pages.buttonsTable.texts.status')}>
              <Status label={viewing.active ? t('pages.buttonsTable.texts.active') : t('pages.buttonsTable.texts.inactive')} severity={viewing.active ? 'success' : 'neutral'} />
            </Details>
            <Details label={t('pages.buttonsTable.texts.description')} value={viewing.description} />
          </div>
        )}
      </Dialog>
    </div>
  );
}
