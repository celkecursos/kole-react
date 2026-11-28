import { Button, Tooltip } from '../../../../src';

export default function Exemplo() {
  return (
    <div className="demo-linha">
      <Tooltip text="Dica em cima" position="top">
        <Button label="Em cima" appearance="outline" />
      </Tooltip>
      <Tooltip text="Dica à direita" position="right">
        <Button label="À direita" appearance="outline" />
      </Tooltip>
      <Tooltip text="Dica embaixo" position="bottom" color="primary">
        <Button label="Embaixo" appearance="outline" />
      </Tooltip>
      {/* no Botao, a prop dica faz o mesmo; o nome acessível continua no aria-label */}
      <Button icon="printer" aria-label="Imprimir" tooltip="Imprimir" appearance="soft" />
    </div>
  );
}
