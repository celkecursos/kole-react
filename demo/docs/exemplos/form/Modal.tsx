import { useState } from 'react';
import { Button, EmailField, TextField, Form, FormSection, useToast } from '../../../../src';

const EMPTY = { name: '', email: '' };

export default function Example() {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState(EMPTY);

  const openForm = () => {
    setF(EMPTY);
    setOpen(true);
  };
  // on save, every empty required field reports its issue, even without having been touched
  const save = () => {
    if (!f.name || !f.email) return;
    setOpen(false);
    toast.success('Cliente salvo');
  };

  return (
    <>
      <Button label="Novo cliente" icon="user-plus" onClick={openForm} />
      <Form layout="modal" entity="cliente" size="medium" open={open} onCancel={() => setOpen(false)} onSave={save}>
        <FormSection legend="Identificação" icon="id-card">
          <TextField className="kl-col-full" label="Nome" required value={f.name} onChange={(name) => setF({ ...f, name: name })} />
          <EmailField className="kl-col-full" label="E-mail" required value={f.email} onChange={(email) => setF({ ...f, email })} />
        </FormSection>
      </Form>
    </>
  );
}
