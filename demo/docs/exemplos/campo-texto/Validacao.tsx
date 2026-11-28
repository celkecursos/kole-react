import { useState } from 'react';
import { TextField } from '../../../../src';

export default function Exemplo() {
  const [email, setEmail] = useState('');
  const [codigo, setCodigo] = useState('');

  return (
    <div className="demo-grade-2">
      {/* the error shows when leaving the field after typing */}
      <TextField
        label="E-mail"
        type="email"
        value={email}
        onChange={setEmail}
        validate={(v) => (v && !/^\S+@\S+\.\S+$/.test(v) ? 'Informe um e-mail válido.' : '')}
      />
      <TextField label="Código do produto" value={codigo} onChange={setCodigo} warning="Código já usado em outro produto." />
      <TextField label="Erro vindo do servidor" value="ABC" error="Este código não existe." />
      <TextField label="Desabilitado" value="Não editável" disabled />
    </div>
  );
}
