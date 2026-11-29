import { Details, Status } from '../../../../src';

export default function Example() {
  return (
    <div className="demo-stack">
      <div className="demo-grid">
        <Details label="Pedido" value="PED-2026-0042" />
        <Details label="Cliente" value="Mercado Bom Preço" />
        <Details label="Entrega" value="15/11/2026" />
        <Details label="Situação">
          <Status label="Pago" severity="success" />
        </Details>
      </div>
      {/* row: label and value side by side */}
      <div className="demo-stack-p">
        <Details label="Telefone" value="(41) 3333-4444" layout="row" />
        <Details label="E-mail" value="compras@bompreco.com.br" layout="row" />
      </div>
    </div>
  );
}
