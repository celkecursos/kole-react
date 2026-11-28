import { Button } from '../../../../src';

export default function Exemplo() {
  return (
    <div className="demo-linha">
      <Button label="Novo pedido" icon="plus" />
      <Button label="Próximo" icon="arrow-right" iconPosition="right" appearance="outline" />
      <Button label="Baixar" icon="download" highlightedIcon severity="success" />
      {/* icon only: aria-label gives the name (screen reader) and tooltip shows the balloon */}
      <Button icon="pencil" aria-label="Editar" tooltip="Editar" appearance="soft" />
      <Button icon="trash-2" aria-label="Excluir" tooltip="Excluir" severity="danger" appearance="soft" />
    </div>
  );
}
