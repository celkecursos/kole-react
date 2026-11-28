import { useState } from 'react';
import { SelectField } from '../../../../src';

export default function Exemplo() {
  const [situacao, setSituacao] = useState<string | null>(null);

  return (
    // variant="inline": a pill with the label inside, for filter bars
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
