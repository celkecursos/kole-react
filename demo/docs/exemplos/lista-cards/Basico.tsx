import { useState } from 'react';
import { Badge, Card, CardList } from '../../../../src';
import { ORDERS } from '../tabela/dados';

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export default function Example() {
  const [page, setPage] = useState(1);
  const size = 6;

  return (
    <CardList
      label="Pedidos"
      items={ORDERS.slice((page - 1) * size, page * size)}
      minWidth="14rem"
      card={(p) => (
        <Card title={p.number} subtitle={p.customer} tools={<Badge label={p.status} color={p.status === 'Pago' ? 'success' : 'warning'} appearance="soft" />}>
          <strong>{BRL.format(p.total)}</strong>
        </Card>
      )}
      pagination={{ total: ORDERS.length, page, size, onPageChange: setPage }}
    />
  );
}
