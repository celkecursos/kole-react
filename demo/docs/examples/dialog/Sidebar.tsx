import { useState } from 'react';
import { Button, Dialog } from '../../../../src';

export default function Example() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button label="Ver detalhes" icon="panel-right" appearance="outline" onClick={() => setOpen(true)} />
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Pedido PED-2026-0042"
        appearance="side"
        tone="dark"
        footer={<Button label="Fechar" onClick={() => setOpen(false)} />}
      >
        <p>Painel encostado à direita, com a altura da tela. Bom para detalhes e filtros sem sair da listagem.</p>
      </Dialog>
    </>
  );
}
