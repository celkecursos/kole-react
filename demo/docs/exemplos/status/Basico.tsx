import { Status } from '../../../../src';

export default function Exemplo() {
  return (
    <div className="demo-linha">
      <Status label="Pago" severity="success" />
      <Status label="Em análise" severity="info" />
      <Status label="Aguardando pagamento" severity="warning" />
      <Status label="Cancelado" severity="danger" />
      <Status label="Rascunho" />
      <Status label="Enviado" severity="success" icon="truck" />
    </div>
  );
}
