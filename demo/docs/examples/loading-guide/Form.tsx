import { useState } from 'react';
import { Button, TextField, Form, FormSection, useToast } from '../../../../src';

export default function Example() {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('Bebidas');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    // in the app: await api.save(...)
    await new Promise((ok) => setTimeout(ok, 1500));
    setSaving(false);
    setOpen(false);
    toast.success('Categoria salva');
  };

  return (
    <>
      <Button label="Editar categoria" icon="pencil" appearance="outline" onClick={() => setOpen(true)} />
      {/* saving: Save spins and refuses clicks; Cancel is disabled */}
      <Form layout="modal" entity="categoria" mode="edit" size="small" open={open} saving={saving} onSave={save} onCancel={() => setOpen(false)}>
        <FormSection legend="Categoria">
          <TextField className="kl-col-full" label="Nome" required value={name} onChange={setName} />
        </FormSection>
      </Form>
    </>
  );
}
