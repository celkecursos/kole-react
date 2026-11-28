import { useState } from 'react';
import { RowAction, Button } from '../../../../src';

export default function Exemplo() {
  const [enviando, setEnviando] = useState(false);
  const [baixando, setBaixando] = useState(false);

  const simular = (ligar: (v: boolean) => void) => {
    ligar(true);
    setTimeout(() => ligar(false), 1500);
  };

  return (
    <div className="demo-linha">
      {/* o botão continua focável e recusa o clique repetido */}
      <Button label={enviando ? 'Enviando…' : 'Enviar pedido'} icon="send" loading={enviando} onClick={() => simular(setEnviando)} />
      <RowAction icon="download" label="Baixar nota" severity="primary" loading={baixando} onClick={() => simular(setBaixando)} />
    </div>
  );
}
