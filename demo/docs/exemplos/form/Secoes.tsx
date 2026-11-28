import { useState } from 'react';
import { CepField, SelectField, TextField, StateField, FormSection } from '../../../../src';

export default function Exemplo() {
  const [f, setF] = useState({ nome: '', categoria: null as string | null, cep: '', uf: null as string | null, cidade: '' });

  return (
    <div className="demo-pilha">
      {/* the section builds the grid: columns={3} and the kl-col-2, kl-col-3 and kl-col-full classes */}
      <FormSection legend="Produto" icon="package">
        <TextField className="kl-col-2" label="Nome" required value={f.nome} onChange={(nome) => setF({ ...f, nome })} />
        <SelectField
          label="Categoria"
          value={f.categoria}
          onChange={(categoria) => setF({ ...f, categoria })}
          options={[
            { value: 'bebidas', label: 'Bebidas' },
            { value: 'limpeza', label: 'Limpeza' },
          ]}
        />
      </FormSection>
      <FormSection legend="Endereço do depósito" icon="map-pin">
        <CepField label="CEP" value={f.cep} onChange={(cep) => setF({ ...f, cep })} />
        <StateField label="UF" value={f.uf} onChange={(uf) => setF({ ...f, uf })} />
        <TextField label="Cidade" value={f.cidade} onChange={(cidade) => setF({ ...f, cidade })} />
      </FormSection>
    </div>
  );
}
