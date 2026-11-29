import { useState } from 'react';
import { Chip } from '../../../../src';

export default function Example() {
  const [filters, setFilters] = useState([
    { field: 'Cliente', label: 'Mercado Bom Preço' },
    { field: 'Situação', label: 'Pago' },
    { field: 'UF', label: 'PR' },
  ]);

  return (
    <div className="demo-linha">
      {filters.map((f) => (
        <Chip key={f.field} field={f.field} label={f.label} onRemove={() => setFilters(filters.filter((x) => x !== f))} />
      ))}
      {!filters.length && <span>Nenhum filtro aplicado.</span>}
      <Chip label="Só leitura" />
    </div>
  );
}
