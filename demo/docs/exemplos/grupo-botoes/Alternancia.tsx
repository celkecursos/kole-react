import { useState } from 'react';
import { ToggleGroup } from '../../../../src';

export default function Exemplo() {
  const [periodo, setPeriodo] = useState<string | null>('semana');
  const [colunas, setColunas] = useState<string[]>(['cliente', 'total']);

  return (
    <div className="demo-pilha-p">
      <ToggleGroup
        label="Período"
        format="rectangle"
        value={periodo}
        onChange={setPeriodo}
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
        value={colunas}
        onChange={setColunas}
        options={[
          { value: 'cliente', label: 'Cliente' },
          { value: 'total', label: 'Total' },
          { value: 'situacao', label: 'Situação' },
        ]}
      />
    </div>
  );
}
