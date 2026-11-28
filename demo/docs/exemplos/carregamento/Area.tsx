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
      {/* in an area: when the content doesn't have a known shape */}
      <Loading message="Carregando o painel" />
      <div className="demo-linha">
        <Button label="Gerar relatório (2 s)" icon="file-text" onClick={gerar} />
      </div>
      {/* blocking: covers the screen and holds focus; only when nothing can be used */}
      {gerando && <Loading message="Gerando relatório" blocking />}
    </div>
  );
}
