import { Button, PageHeader } from '../../../../src';

export default function Exemplo() {
  return (
    <PageHeader
      title="Pedidos"
      icon="shopping-cart"
      category="Vendas"
      // trilha: o caminho vem do menu da Estrutura; a lista acrescenta passos no fim
      breadcrumb={[{ label: 'PED-2026-0042' }]}
      actions={
        <>
          <Button label="Exportar" icon="download" severity="secondary" appearance="outline" />
          <Button label="Novo pedido" icon="plus" />
        </>
      }
    >
      Pedidos dos últimos 30 dias. Use os filtros para ver períodos anteriores.
    </PageHeader>
  );
}
