import { useState } from 'react';
import { Button, Loading } from '../../../../src';

export default function Exemplo() {
  const [bloqueado, setBloqueado] = useState(false);

  const gerar = () => {
    setBloqueado(true);
    setTimeout(() => setBloqueado(false), 2000);
  };

  return (
    <div className="demo-pilha-p">
      {/* inside an area */}
      <Loading message="Carregando pedidos" />
      {/* blocking: covers the screen and holds focus until it's done */}
      <div className="demo-linha">
        <Button label="Gerar relatório (2 s)" icon="file-text" onClick={gerar} />
      </div>
      {bloqueado && <Loading message="Gerando relatório" blocking />}
    </div>
  );
}
