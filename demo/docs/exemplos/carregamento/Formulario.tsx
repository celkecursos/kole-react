import { useState } from 'react';
import { Button, TextField, Form, FormSection, useToast } from '../../../../src';

export default function Exemplo() {
  const toast = useToast();
  const [aberto, setAberto] = useState(false);
  const [nome, setNome] = useState('Bebidas');
  const [salvando, setSalvando] = useState(false);

  const salvar = async () => {
    setSalvando(true);
    // no app: await api.salvar(...)
    await new Promise((ok) => setTimeout(ok, 1500));
    setSalvando(false);
    setAberto(false);
    toast.success('Categoria salva');
  };

  return (
    <>
      <Button label="Editar categoria" icon="pencil" appearance="outline" onClick={() => setAberto(true)} />
      {/* salvando: o Salvar gira e recusa o clique; o Cancelar fica desabilitado */}
      <Form layout="modal" entity="categoria" mode="edit" size="small" open={aberto} saving={salvando} onSave={salvar} onCancel={() => setAberto(false)}>
        <FormSection legend="Categoria">
          <TextField className="kl-col-full" label="Nome" required value={nome} onChange={setNome} />
        </FormSection>
      </Form>
    </>
  );
}
