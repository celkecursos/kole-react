import { Button, ErrorScreen } from '../../../../src';

export default function Exemplo() {
  return (
    <ErrorScreen
      fullScreen="contained"
      code={500}
      color="danger"
      title="Algo deu errado do nosso lado"
      description="Já fomos avisados. Tente de novo em alguns minutos."
      icon="triangle-alert"
      // detalhe: o identificador para o suporte encontrar o erro
      detail="Código do erro: 7f3a-91c2"
      actions={<Button label="Tentar de novo" icon="refresh-cw" />}
    />
  );
}
