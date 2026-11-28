import { useState } from 'react';
import { ChoiceGroup, Table, type Column } from '../../../../src';
import { PEDIDOS, type Pedido } from '../tabela/dados';

const COLUNAS: Column<Pedido>[] = [
  { field: 'numero', label: 'Pedido', featured: true },
  { field: 'cliente', label: 'Cliente' },
];

type Estado = 'carregando' | 'atualizando' | 'pronto';

export default function Exemplo() {
  const [estado, setEstado] = useState<Estado | null>('carregando');

  return (
    <div className="demo-pilha-p">
      <ChoiceGroup<Estado>
        ariaLabel="Estado da tabela"
        value={estado}
        onChange={setEstado}
        options={[
          { value: 'carregando', label: 'Primeira carga' },
          { value: 'atualizando', label: 'Paginando' },
          { value: 'pronto', label: 'Pronta' },
        ]}
      />
      {/* carregando = silhuetas (primeira carga) · atualizando = mantém os dados, esmaecidos */}
      <Table
        label="Pedidos"
        columns={COLUNAS}
        rows={PEDIDOS.slice(0, 3)}
        loading={estado === 'carregando'}
        refreshing={estado === 'atualizando'}
      />
    </div>
  );
}
