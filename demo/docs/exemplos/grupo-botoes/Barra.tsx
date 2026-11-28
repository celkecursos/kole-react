import { ButtonToolbar, Button } from '../../../../src';

export default function Exemplo() {
  return (
    // distribuicao="entre": o primeiro grupo à esquerda, o resto à direita
    <ButtonToolbar label="Ações do pedido" distribution="between">
      <Button label="Excluir" icon="trash-2" severity="danger" appearance="text" />
      <div className="demo-linha">
        <Button label="Cancelar" severity="secondary" appearance="outline" />
        <Button label="Salvar" icon="save" />
      </div>
    </ButtonToolbar>
  );
}
