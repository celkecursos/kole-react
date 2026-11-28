import { useState } from 'react';
import { SelectField } from '../../../../src';

export default function Exemplo() {
  const [situacao, setSituacao] = useState<string | null>(null);

  return (
    // variante="inline": pílula com o rótulo dentro, para barras de filtro
    <SelectField
      variant="inline"
      label="Situação"
      placeholder="Todas"
      clearButton
      value={situacao}
      onChange={setSituacao}
      options={[
        { value: 'aberto', label: 'Em aberto' },
        { value: 'pago', label: 'Pago' },
        { value: 'cancelado', label: 'Cancelado' },
      ]}
    />
  );
}
