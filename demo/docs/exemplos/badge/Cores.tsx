import { Badge } from '../../../../src';

export default function Example() {
  return (
    <div className="demo-linha">
      <Badge label="Principal" />
      <Badge label="Destaque" color="accent" />
      <Badge label="Pago" color="success" />
      <Badge label="Pendente" color="warning" />
      <Badge label="Cancelado" color="danger" />
      <Badge label="Novo" color="info" />
      <Badge label="Arquivado" color="neutral" />
    </div>
  );
}
