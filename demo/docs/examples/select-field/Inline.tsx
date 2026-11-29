import { useState } from 'react';
import { SelectField } from '../../../../src';

export default function Example() {
  const [status, setStatus] = useState<string | null>(null);

  return (
    // variant="inline": a pill with the label inside, for filter bars
    <SelectField
      variant="inline"
      label="Situação"
      placeholder="Todas"
      clearButton
      value={status}
      onChange={setStatus}
      options={[
        { value: 'aberto', label: 'Em aberto' },
        { value: 'pago', label: 'Pago' },
        { value: 'cancelado', label: 'Cancelado' },
      ]}
    />
  );
}
