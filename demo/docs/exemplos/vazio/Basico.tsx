import { Button, EmptyState } from '../../../../src';

export default function Exemplo() {
  return (
    <div className="demo-grade-2">
      <EmptyState title="Nenhum pedido ainda" description="Os pedidos cadastrados aparecem aqui.">
        <Button label="Novo pedido" icon="plus" size="small" />
      </EmptyState>
      <EmptyState icon="search" title="Nada encontrado" description="Tente outro termo ou limpe os filtros." />
    </div>
  );
}
