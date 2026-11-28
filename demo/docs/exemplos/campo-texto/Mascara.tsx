import { useState } from 'react';
import { TextField } from '../../../../src';

export default function Exemplo() {
  const [cpf, setCpf] = useState('');
  const [placa, setPlaca] = useState('');

  return (
    <div className="demo-grade-2">
      {/* `0` = dígito · `A` = letra · `S` = letra ou dígito */}
      <TextField label="CPF" mask="000.000.000-00" value={cpf} onChange={setCpf} inputMode="numeric" />
      <TextField label="Placa" mask="AAA-0S00" uppercase value={placa} onChange={setPlaca} />
    </div>
  );
}
