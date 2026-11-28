import { Button, ErrorScreen } from '../../../../src';

export default function Exemplo() {
  return (
    // fullScreen="contained": inside an area; the default (full) takes the window
    <ErrorScreen
      fullScreen="contained"
      code={404}
      title="Página não encontrada"
      description="O endereço pode ter mudado ou a página foi removida."
      icon="search"
      actions={
        <>
          <Button label="Voltar" icon="arrow-left" severity="secondary" appearance="outline" />
          <Button label="Ir para o painel" icon="house" />
        </>
      }
    />
  );
}
