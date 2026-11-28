import { Button, Toast } from '../../../../src';

export default function Exemplo() {
  return (
    // the toast card directly on the page, as a fixed notice
    <Toast
      severity="info"
      variant="header"
      title="Atualização do sistema"
      time="há 5 min"
      detail="A versão 2.4 entra no ar hoje às 22h. Salve o que estiver fazendo antes disso."
      actions={<Button label="Ver novidades" size="small" appearance="text" />}
    />
  );
}
