import { useState } from 'react';
import { Button, TextField } from '../../../../src';

export default function Exemplo() {
  const [valor, setValor] = useState('150,00');
  const [busca, setBusca] = useState('');

  return (
    <div className="demo-grade-2">
      <TextField label="Valor" prefix="R$" value={valor} onChange={setValor} inputMode="decimal" />
      <TextField label="Site" prefix="https://" suffix=".com.br" placeholder="minhaloja" />
      <TextField
        label="Buscar pedido"
        icon="search"
        value={busca}
        onChange={setBusca}
        suffix={<Button icon="x" appearance="text" size="small" aria-label="Limpar" tooltip="Limpar" onClick={() => setBusca('')} />}
      />
    </div>
  );
}
