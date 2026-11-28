import { RowAction, Table, useToast, type Column } from '../../../../src';
import { PEDIDOS, type Pedido } from './dados';

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

const COLUNAS: Column<Pedido>[] = [
  { field: 'numero', label: 'Pedido', featured: true },
  { field: 'cliente', label: 'Cliente' },
  { field: 'total', label: 'Total', align: 'right', format: (v) => BRL.format(v as number) },
  {
    field: 'situacao',
    label: 'Situação',
    // severidade = a célula vira selo de situação
    severity: (p) => (p.situacao === 'Pago' ? 'success' : p.situacao === 'Cancelado' ? 'danger' : 'warning'),
  },
];

export default function Exemplo() {
  const toast = useToast();

  return (
    <Table
      label="Pedidos"
      columns={COLUNAS}
      rows={PEDIDOS.slice(0, 5)}
      actions={(p) => (
        <>
          <RowAction icon="eye" label="Visualizar" severity="primary" onClick={() => toast.info(p.numero)} />
          <RowAction icon="trash-2" label="Excluir" severity="danger" onClick={() => toast.danger(`Excluir ${p.numero}`)} />
        </>
      )}
    />
  );
}
