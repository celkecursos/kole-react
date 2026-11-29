import { useState } from 'react';
import { ChoiceGroup, Table, type Column } from '../../../../src';
import { ORDERS, type Order } from '../tabela/dados';

const COLUMNS: Column<Order>[] = [
  { field: 'numero', label: 'Pedido', featured: true },
  { field: 'cliente', label: 'Cliente' },
];

type State = 'carregando' | 'atualizando' | 'pronto';

export default function Example() {
  const [state, setState] = useState<State | null>('carregando');

  return (
    <div className="demo-pilha-p">
      <ChoiceGroup<State>
        ariaLabel="Estado da tabela"
        value={state}
        onChange={setState}
        options={[
          { value: 'carregando', label: 'Primeira carga' },
          { value: 'atualizando', label: 'Paginando' },
          { value: 'pronto', label: 'Pronta' },
        ]}
      />
      {/* loading = silhouettes (first load) · refreshing = keeps the data, faded */}
      <Table
        label="Pedidos"
        columns={COLUMNS}
        rows={ORDERS.slice(0, 3)}
        loading={state === 'carregando'}
        refreshing={state === 'atualizando'}
      />
    </div>
  );
}
