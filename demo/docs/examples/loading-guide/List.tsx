import { useState } from 'react';
import { ChoiceGroup, Table, type Column } from '../../../../src';
import { ORDERS, type Order } from '../table/data';

const COLUMNS: Column<Order>[] = [
  { field: 'number', label: 'Pedido', featured: true },
  { field: 'customer', label: 'Cliente' },
];

type State = 'loading' | 'refreshing' | 'ready';

export default function Example() {
  const [state, setState] = useState<State | null>('loading');

  return (
    <div className="demo-stack-p">
      <ChoiceGroup<State>
        ariaLabel="Estado da tabela"
        value={state}
        onChange={setState}
        options={[
          { value: 'loading', label: 'Primeira carga' },
          { value: 'refreshing', label: 'Paginando' },
          { value: 'ready', label: 'Pronta' },
        ]}
      />
      {/* loading = silhouettes (first load) · refreshing = keeps the data, faded */}
      <Table
        label="Pedidos"
        columns={COLUMNS}
        rows={ORDERS.slice(0, 3)}
        loading={state === 'loading'}
        refreshing={state === 'refreshing'}
      />
    </div>
  );
}
