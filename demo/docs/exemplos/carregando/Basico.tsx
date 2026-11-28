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
      {/* dentro de uma área */}
      <Loading message="Carregando pedidos" />
      {/* bloqueante: cobre a tela e segura o foco até terminar */}
      <div className="demo-linha">
        <Button label="Gerar relatório (2 s)" icon="file-text" onClick={gerar} />
      </div>
      {bloqueado && <Loading message="Gerando relatório" blocking />}
    </div>
  );
}
