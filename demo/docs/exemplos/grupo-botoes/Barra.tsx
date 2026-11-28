import { ButtonToolbar, Button } from '../../../../src';

export default function Exemplo() {
  return (
    // distribution="between": the first group on the left, the rest on the right
    <ButtonToolbar label="Ações do pedido" distribution="between">
      <Button label="Excluir" icon="trash-2" severity="danger" appearance="text" />
      <div className="demo-linha">
        <Button label="Cancelar" severity="secondary" appearance="outline" />
        <Button label="Salvar" icon="save" />
      </div>
    </ButtonToolbar>
  );
}
