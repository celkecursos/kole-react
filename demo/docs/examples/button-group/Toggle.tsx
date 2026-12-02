import { useState } from 'react';
import { ToggleGroup } from '../../../../src';

export default function Example() {
  const [period, setPeriod] = useState<string | null>('week');
  const [columns, setColumns] = useState<string[]>(['customer', 'total']);

  return (
    <div className="demo-stack-p">
      <ToggleGroup
        label="Período"
        format="rectangle"
        value={period}
        onChange={setPeriod}
        options={[
          { value: 'day', label: 'Hoje' },
          { value: 'week', label: 'Semana' },
          { value: 'month', label: 'Mês' },
        ]}
      />
      {/* multiple: turns each option on and off */}
      <ToggleGroup
        multiple
        label="Colunas visíveis"
        format="rectangle"
        value={columns}
        onChange={setColumns}
        options={[
          { value: 'customer', label: 'Cliente' },
          { value: 'total', label: 'Total' },
          { value: 'status', label: 'Situação' },
        ]}
      />
    </div>
  );
}
