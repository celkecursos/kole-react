import { useState } from 'react';
import { Badge, Card, CardList } from '../../../../src';
import { PEDIDOS } from '../tabela/dados';

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export default function Exemplo() {
  const [pagina, setPagina] = useState(1);
  const tamanho = 6;

  return (
    <CardList
      label="Pedidos"
      items={PEDIDOS.slice((pagina - 1) * tamanho, pagina * tamanho)}
      minWidth="14rem"
      card={(p) => (
        <Card title={p.numero} subtitle={p.cliente} tools={<Badge label={p.situacao} color={p.situacao === 'Pago' ? 'success' : 'warning'} appearance="soft" />}>
          <strong>{BRL.format(p.total)}</strong>
        </Card>
      )}
      pagination={{ total: PEDIDOS.length, page: pagina, size: tamanho, onPageChange: setPagina }}
    />
  );
}
