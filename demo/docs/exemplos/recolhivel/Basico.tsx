import { useState } from 'react';
import { Button, Collapsible } from '../../../../src';

export default function Example() {
  const [open, setOpen] = useState(false);

  return (
    <div className="demo-pilha-p">
      <div className="demo-linha">
        <Button
          label={open ? 'Menos filtros' : 'Mais filtros'}
          icon="sliders-horizontal"
          appearance="outline"
          aria-expanded={open}
          aria-controls="mais-filtros"
          onClick={() => setOpen((a) => !a)}
        />
      </div>
      <Collapsible id="mais-filtros" open={open}>
        <p style={{ margin: 0 }}>Os filtros avançados aparecem aqui, com uma animação suave. Fechado, o conteúdo sai do Tab.</p>
      </Collapsible>
    </div>
  );
}
