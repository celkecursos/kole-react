import { useState } from 'react';
import { ToggleGroup } from '../../../../src';

export default function Example() {
  const [period, setPeriod] = useState<string | null>('semana');
  const [columns, setColumns] = useState<string[]>(['cliente', 'total']);

  return (
    <div className="demo-stack-p">
      <ToggleGroup
        label="Período"
        format="rectangle"
        value={period}
        onChange={setPeriod}
        options={[
          { value: 'dia', label: 'Hoje' },
          { value: 'semana', label: 'Semana' },
          { value: 'mes', label: 'Mês' },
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
          { value: 'cliente', label: 'Cliente' },
          { value: 'total', label: 'Total' },
          { value: 'situacao', label: 'Situação' },
        ]}
      />
    </div>
  );
}
