import { useState } from 'react';
import { Button, Loading } from '../../../../src';

export default function Example() {
  const [generating, setGenerating] = useState(false);

  const generate = () => {
    setGenerating(true);
    setTimeout(() => setGenerating(false), 2000);
  };

  return (
    <div className="demo-pilha-p">
      {/* in an area: when the content doesn't have a known shape */}
      <Loading message="Carregando o painel" />
      <div className="demo-linha">
        <Button label="Gerar relatório (2 s)" icon="file-text" onClick={generate} />
      </div>
      {/* blocking: covers the screen and holds focus; only when nothing can be used */}
      {generating && <Loading message="Gerando relatório" blocking />}
    </div>
  );
}
