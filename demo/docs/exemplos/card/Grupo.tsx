import { Card, CardGroup } from '../../../../src';

export default function Exemplo() {
  return (
    // CardGroup: cards joined in a single strip, with a shared border
    <CardGroup>
      <Card title="Hoje">37 pedidos</Card>
      <Card title="Semana">212 pedidos</Card>
      <Card title="Mês">884 pedidos</Card>
    </CardGroup>
  );
}
