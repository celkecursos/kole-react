import { Card, CardGroup } from '../../../../src';

export default function Exemplo() {
  return (
    // GrupoCards: cards colados numa faixa só, com borda comum
    <CardGroup>
      <Card title="Hoje">37 pedidos</Card>
      <Card title="Semana">212 pedidos</Card>
      <Card title="Mês">884 pedidos</Card>
    </CardGroup>
  );
}
