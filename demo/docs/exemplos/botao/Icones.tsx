import { Button } from '../../../../src';

export default function Exemplo() {
  return (
    <div className="demo-linha">
      <Button label="Novo pedido" icon="plus" />
      <Button label="Próximo" icon="arrow-right" iconPosition="right" appearance="outline" />
      <Button label="Baixar" icon="download" highlightedIcon severity="success" />
      {/* só ícone: aria-label dá o nome (leitor de tela) e dica mostra o balão */}
      <Button icon="pencil" aria-label="Editar" tooltip="Editar" appearance="soft" />
      <Button icon="trash-2" aria-label="Excluir" tooltip="Excluir" severity="danger" appearance="soft" />
    </div>
  );
}
