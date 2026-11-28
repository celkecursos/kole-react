import { useState } from 'react';
import { ChoiceGroup } from '../../../../src';

export default function Exemplo() {
  const [periodo, setPeriodo] = useState<string | null>('mes');
  const [entrega, setEntrega] = useState<string | null>(null);

  return (
    <div className="demo-grade-2">
      <ChoiceGroup
        label="Período"
        value={periodo}
        onChange={setPeriodo}
        options={[
          { value: 'dia', label: 'Dia' },
          { value: 'semana', label: 'Semana' },
          { value: 'mes', label: 'Mês' },
        ]}
      />
      <ChoiceGroup
        label="Entrega"
        appearance="radio"
        required
        value={entrega}
        onChange={setEntrega}
        options={[
          { value: 'retirar', label: 'Retirar na loja' },
          { value: 'motoboy', label: 'Motoboy (mesmo dia)' },
          { value: 'correio', label: 'Correio', disabled: true },
        ]}
      />
    </div>
  );
}
