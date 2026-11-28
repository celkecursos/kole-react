import { useState } from 'react';
import { Button, Loading } from '../../../../src';

export default function Exemplo() {
  const [gerando, setGerando] = useState(false);

  const gerar = () => {
    setGerando(true);
    setTimeout(() => setGerando(false), 2000);
  };

  return (
    <div className="demo-pilha-p">
      {/* numa área: quando o conteúdo não tem um formato conhecido */}
      <Loading message="Carregando o painel" />
      <div className="demo-linha">
        <Button label="Gerar relatório (2 s)" icon="file-text" onClick={gerar} />
      </div>
      {/* bloqueante: cobre a tela e segura o foco; só quando nada pode ser usado */}
      {gerando && <Loading message="Gerando relatório" blocking />}
    </div>
  );
}
