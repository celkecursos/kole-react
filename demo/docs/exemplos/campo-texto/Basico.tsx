import { useState } from 'react';
import { TextField } from '../../../../src';

export default function Exemplo() {
  const [nome, setNome] = useState('');

  return (
    <TextField
      label="Nome do cliente"
      placeholder="Ex.: Mercado Bom Preço"
      tooltip="Como aparece na nota fiscal."
      required
      value={nome}
      onChange={setNome}
    />
  );
}
