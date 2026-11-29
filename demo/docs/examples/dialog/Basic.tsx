import { useState } from 'react';
import { Button, TextField, Dialog } from '../../../../src';

export default function Example() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const close = () => setOpen(false);

  return (
    <>
      <Button label="Nova categoria" icon="plus" onClick={() => setOpen(true)} />
      <Dialog
        open={open}
        onClose={close}
        title="Nova categoria"
        subtitle="Agrupa os produtos no catálogo."
        icon="tags"
        size="small"
        footer={
          <>
            <Button label="Cancelar" severity="secondary" appearance="outline" onClick={close} />
            <Button label="Salvar" onClick={close} />
          </>
        }
      >
        <TextField label="Nome" value={name} onChange={setName} required autoFocus />
      </Dialog>
    </>
  );
}
