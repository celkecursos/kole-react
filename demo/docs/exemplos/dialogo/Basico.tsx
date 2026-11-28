import { useState } from 'react';
import { Button, TextField, Dialog } from '../../../../src';

export default function Exemplo() {
  const [aberto, setAberto] = useState(false);
  const [nome, setNome] = useState('');
  const fechar = () => setAberto(false);

  return (
    <>
      <Button label="Nova categoria" icon="plus" onClick={() => setAberto(true)} />
      <Dialog
        open={aberto}
        onClose={fechar}
        title="Nova categoria"
        subtitle="Agrupa os produtos no catálogo."
        icon="tags"
        size="small"
        footer={
          <>
            <Button label="Cancelar" severity="secondary" appearance="outline" onClick={fechar} />
            <Button label="Salvar" onClick={fechar} />
          </>
        }
      >
        <TextField label="Nome" value={nome} onChange={setNome} required autoFocus />
      </Dialog>
    </>
  );
}
