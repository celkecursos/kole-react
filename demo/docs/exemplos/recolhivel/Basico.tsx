import { useState } from 'react';
import { Button, Collapsible } from '../../../../src';

export default function Exemplo() {
  const [aberto, setAberto] = useState(false);

  return (
    <div className="demo-pilha-p">
      <div className="demo-linha">
        <Button
          label={aberto ? 'Menos filtros' : 'Mais filtros'}
          icon="sliders-horizontal"
          appearance="outline"
          aria-expanded={aberto}
          aria-controls="mais-filtros"
          onClick={() => setAberto((a) => !a)}
        />
      </div>
      <Collapsible id="mais-filtros" open={aberto}>
        <p style={{ margin: 0 }}>Os filtros avançados aparecem aqui, com uma animação suave. Fechado, o conteúdo sai do Tab.</p>
      </Collapsible>
    </div>
  );
}
