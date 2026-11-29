import { useState } from 'react';
import { Button, ChoiceGroup, Table, type Column } from '../../../../src';
import { ORDERS, type Order } from './dados';

const COLUMNS: Column<Order>[] = [
  { field: 'numero', label: 'Pedido', featured: true },
  { field: 'cliente', label: 'Cliente' },
];

type State = 'carregando' | 'vazio' | 'error';

export default function Example() {
  const [state, setState] = useState<State | null>('vazio');

  return (
    <div className="demo-pilha-p">
      <ChoiceGroup<State>
        ariaLabel="Estado da tabela"
        value={state}
        onChange={setState}
        options={[
          { value: 'carregando', label: 'Carregando' },
          { value: 'vazio', label: 'Vazia' },
          { value: 'error', label: 'Erro' },
        ]}
      />
      <Table
        label="Pedidos"
        columns={COLUMNS}
        rows={state === 'vazio' ? [] : ORDERS.slice(0, 3)}
        loading={state === 'carregando'}
        error={state === 'error' ? 'Não foi possível carregar os pedidos.' : undefined}
        onReload={() => setState('vazio')}
        emptyTitle="Nenhum pedido encontrado"
        emptyDescription="Ajuste os filtros ou cadastre um pedido novo."
        emptyActions={<Button label="Novo pedido" icon="plus" size="small" />}
      />
    </div>
  );
}
