import { useState } from 'react';
import { CepField, SelectField, TextField, StateField, FormSection } from '../../../../src';

export default function Example() {
  const [f, setF] = useState({ name: '', category: null as string | null, cep: '', uf: null as string | null, city: '' });

  return (
    <div className="demo-pilha">
      {/* the section builds the grid: columns={3} and the kl-col-2, kl-col-3 and kl-col-full classes */}
      <FormSection legend="Produto" icon="package">
        <TextField className="kl-col-2" label="Nome" required value={f.name} onChange={(name) => setF({ ...f, name: name })} />
        <SelectField
          label="Categoria"
          value={f.category}
          onChange={(category) => setF({ ...f, category: category })}
          options={[
            { value: 'bebidas', label: 'Bebidas' },
            { value: 'limpeza', label: 'Limpeza' },
          ]}
        />
      </FormSection>
      <FormSection legend="Endereço do depósito" icon="map-pin">
        <CepField label="CEP" value={f.cep} onChange={(cep) => setF({ ...f, cep })} />
        <StateField label="UF" value={f.uf} onChange={(uf) => setF({ ...f, uf })} />
        <TextField label="Cidade" value={f.city} onChange={(city) => setF({ ...f, city: city })} />
      </FormSection>
    </div>
  );
}
