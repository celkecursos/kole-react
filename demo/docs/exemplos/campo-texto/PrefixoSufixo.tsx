import { useState } from 'react';
import { Button, TextField } from '../../../../src';

export default function Example() {
  const [value, setValue] = useState('150,00');
  const [search, setSearch] = useState('');

  return (
    <div className="demo-grade-2">
      <TextField label="Valor" prefix="R$" value={value} onChange={setValue} inputMode="decimal" />
      <TextField label="Site" prefix="https://" suffix=".com.br" placeholder="minhaloja" />
      <TextField
        label="Buscar pedido"
        icon="search"
        value={search}
        onChange={setSearch}
        suffix={<Button icon="x" appearance="text" size="small" aria-label="Limpar" tooltip="Limpar" onClick={() => setSearch('')} />}
      />
    </div>
  );
}
