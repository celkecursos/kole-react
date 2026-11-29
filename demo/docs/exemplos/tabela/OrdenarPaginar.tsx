import { useMemo, useState, type Key } from 'react';
import { Table, readField, type Column, type Sort } from '../../../../src';
import { ORDERS, type Order } from './dados';

const COLUMNS: Column<Order>[] = [
  { field: 'numero', label: 'Pedido', featured: true, sortable: true },
  { field: 'cliente', label: 'Cliente', sortable: true },
  { field: 'total', label: 'Total', align: 'right', sortable: true, format: (v) => (v as number).toFixed(2) },
];

export default function Example() {
  const [sort, setSort] = useState<Sort | null>({ field: 'numero', direction: 'asc' });
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(5);
  const [selected, setSelected] = useState<Key[]>([]);

  // in the app, sorting and paging usually happen on the server: here it's in the browser
  const sorted = useMemo(() => {
    if (!sort) return ORDERS;
    const factor = sort.direction === 'asc' ? 1 : -1;
    return [...ORDERS].sort((a, b) => {
      const va = readField(a, sort.field) as string | number;
      const vb = readField(b, sort.field) as string | number;
      return va < vb ? -factor : va > vb ? factor : 0;
    });
  }, [sort]);

  // clicking the header toggles asc → desc
  const ordenar = (field: string) =>
    setSort((o) => ({ field, direction: o?.field === field && o.direction === 'asc' ? 'desc' : 'asc' }));

  return (
    <Table
      label="Pedidos"
      columns={COLUMNS}
      rows={sorted.slice((page - 1) * size, page * size)}
      sort={sort}
      onSort={ordenar}
      selection="multiple"
      selected={selected}
      onSelectionChange={setSelected}
      pagination={{
        total: ORDERS.length,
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
  );
}
