import { Button, PageHeader } from '../../../../src';

export default function Example() {
  return (
    <PageHeader
      title="Pedidos"
      icon="shopping-cart"
      category="Vendas"
      // breadcrumb: the path comes from the AppShell menu; the list adds steps at the end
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
