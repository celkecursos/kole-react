import { useState } from 'react';
import { Button, ChoiceGroup, Table, type Column } from '../../../../src';
import { PEDIDOS, type Pedido } from './dados';

const COLUNAS: Column<Pedido>[] = [
  { field: 'numero', label: 'Pedido', featured: true },
  { field: 'cliente', label: 'Cliente' },
];

type Estado = 'carregando' | 'vazio' | 'error';

export default function Exemplo() {
  const [estado, setEstado] = useState<Estado | null>('vazio');

  return (
    <div className="demo-pilha-p">
      <ChoiceGroup<Estado>
        ariaLabel="Estado da tabela"
        value={estado}
        onChange={setEstado}
        options={[
          { value: 'carregando', label: 'Carregando' },
          { value: 'vazio', label: 'Vazia' },
          { value: 'error', label: 'Erro' },
        ]}
      />
      <Table
        label="Pedidos"
        columns={COLUNAS}
        rows={estado === 'vazio' ? [] : PEDIDOS.slice(0, 3)}
        loading={estado === 'carregando'}
        error={estado === 'error' ? 'Não foi possível carregar os pedidos.' : undefined}
        onReload={() => setEstado('vazio')}
        emptyTitle="Nenhum pedido encontrado"
        emptyDescription="Ajuste os filtros ou cadastre um pedido novo."
        emptyActions={<Button label="Novo pedido" icon="plus" size="small" />}
      />
    </div>
  );
}
