import { useState } from 'react';
import { Button, EmailField, TextField, Form, FormSection, useToast } from '../../../../src';

const VAZIO = { nome: '', email: '' };

export default function Exemplo() {
  const toast = useToast();
  const [aberto, setAberto] = useState(false);
  const [f, setF] = useState(VAZIO);

  const abrir = () => {
    setF(VAZIO);
    setAberto(true);
  };
  // on save, every empty required field reports its issue, even without having been touched
  const salvar = () => {
    if (!f.nome || !f.email) return;
    setAberto(false);
    toast.success('Cliente salvo');
  };

  return (
    <>
      <Button label="Novo cliente" icon="user-plus" onClick={abrir} />
      <Form layout="modal" entity="cliente" size="medium" open={aberto} onCancel={() => setAberto(false)} onSave={salvar}>
        <FormSection legend="Identificação" icon="id-card">
          <TextField className="kl-col-full" label="Nome" required value={f.nome} onChange={(nome) => setF({ ...f, nome })} />
          <EmailField className="kl-col-full" label="E-mail" required value={f.email} onChange={(email) => setF({ ...f, email })} />
        </FormSection>
      </Form>
    </>
  );
}
