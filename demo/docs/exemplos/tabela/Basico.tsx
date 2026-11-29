import { RowAction, Table, useToast, type Column } from '../../../../src';
import { ORDERS, type Order } from './dados';

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

const COLUMNS: Column<Order>[] = [
  { field: 'numero', label: 'Pedido', featured: true },
  { field: 'cliente', label: 'Cliente' },
  { field: 'total', label: 'Total', align: 'right', format: (v) => BRL.format(v as number) },
  {
    field: 'situacao',
    label: 'Situação',
    // severity = the cell becomes a status badge
    severity: (p) => (p.status === 'Pago' ? 'success' : p.status === 'Cancelado' ? 'danger' : 'warning'),
  },
];

export default function Example() {
  const toast = useToast();

  return (
    <Table
      label="Pedidos"
      columns={COLUMNS}
      rows={ORDERS.slice(0, 5)}
      actions={(p) => (
        <>
          <RowAction icon="eye" label="Visualizar" severity="primary" onClick={() => toast.info(p.number)} />
          <RowAction icon="trash-2" label="Excluir" severity="danger" onClick={() => toast.danger(`Excluir ${p.number}`)} />
        </>
      )}
    />
  );
}
