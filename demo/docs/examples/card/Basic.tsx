import { Badge, Button, Card, Image } from '../../../../src';
import { scene } from './scene';

export default function Example() {
  return (
    <div className="demo-cards">
      <Card title="Resumo do dia" subtitle="Atualizado às 10h" tools={<Badge label="Novo" color="accent" />}>
        37 pedidos, R$ 8.420 em vendas.
      </Card>
      <Card
        media={<Image src={scene('#9cc3f5', '#2f7d4f')} alt="Paisagem com morros" />}
        title="Campanha de inverno"
        actions={<Button label="Ver campanha" size="small" />}
      >
        Descontos de até 20% em bebidas quentes.
      </Card>
      <Card title="Estoque crítico" border="danger" footer="3 produtos abaixo do mínimo">
        Café, açúcar e leite em pó.
      </Card>
    </div>
  );
}
