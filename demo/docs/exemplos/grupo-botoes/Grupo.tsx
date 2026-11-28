import { Button, ButtonGroup } from '../../../../src';

export default function Exemplo() {
  return (
    <div className="demo-linha">
      {/* severidade, aparencia, formato e tamanho do grupo viram o padrão dos botões de dentro */}
      <ButtonGroup label="Formatação" appearance="outline" format="rectangle">
        <Button icon="arrow-left" aria-label="Voltar" tooltip="Voltar" />
        <Button label="Hoje" />
        <Button icon="arrow-right" aria-label="Avançar" tooltip="Avançar" />
      </ButtonGroup>
      <ButtonGroup label="Exportar" severity="secondary" size="small">
        <Button label="PDF" icon="file-text" />
        <Button label="Planilha" icon="file-spreadsheet" />
        <Button label="Imprimir" icon="printer" />
      </ButtonGroup>
    </div>
  );
}
