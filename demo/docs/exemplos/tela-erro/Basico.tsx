import { Button, ErrorScreen } from '../../../../src';

export default function Exemplo() {
  return (
    // tela="contida": dentro de uma área; o padrão (cheia) ocupa a janela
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
