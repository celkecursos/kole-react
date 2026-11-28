import { useState } from 'react';
import { Button, Dialog } from '../../../../src';

export default function Exemplo() {
  const [aberto, setAberto] = useState(false);

  return (
    <>
      <Button label="Ver detalhes" icon="panel-right" appearance="outline" onClick={() => setAberto(true)} />
      <Dialog
        open={aberto}
        onClose={() => setAberto(false)}
        title="Pedido PED-2026-0042"
        appearance="side"
        tone="dark"
        footer={<Button label="Fechar" onClick={() => setAberto(false)} />}
      >
        <p>Painel encostado à direita, com a altura da tela. Bom para detalhes e filtros sem sair da listagem.</p>
      </Dialog>
    </>
  );
}
