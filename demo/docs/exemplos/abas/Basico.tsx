import { Tab, Tabs, Details } from '../../../../src';

export default function Example() {
  return (
    <Tabs label="Dados do cliente">
      <Tab value="geral" label="Geral" icon="user">
        <div className="demo-grade">
          <Details label="Nome" value="Mercado Bom Preço" />
          <Details label="CNPJ" value="12.345.678/0001-95" />
        </div>
      </Tab>
      <Tab value="enderecos" label="Endereços" icon="map-pin">
        Rua das Flores, 120 — Curitiba/PR
      </Tab>
      {/* pending: amber chip with the number of pending items */}
      <Tab value="documentos" label="Documentos" icon="paperclip" pendingCount={2}>
        Dois documentos aguardam envio.
      </Tab>
      <Tab value="historico" label="Histórico" icon="history" disabled>
        —
      </Tab>
    </Tabs>
  );
}
