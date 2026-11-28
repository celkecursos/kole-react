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
      {/* on Button, the tooltip prop does the same; the accessible name stays in aria-label */}
      <Button icon="printer" aria-label="Imprimir" tooltip="Imprimir" appearance="soft" />
    </div>
  );
}
