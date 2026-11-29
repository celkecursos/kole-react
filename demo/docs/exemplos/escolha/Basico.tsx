import { useState } from 'react';
import { ChoiceGroup } from '../../../../src';

export default function Example() {
  const [period, setPeriod] = useState<string | null>('mes');
  const [delivery, setDelivery] = useState<string | null>(null);

  return (
    <div className="demo-grade-2">
      <ChoiceGroup
        label="Período"
        value={period}
        onChange={setPeriod}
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
        value={delivery}
        onChange={setDelivery}
        options={[
          { value: 'retirar', label: 'Retirar na loja' },
          { value: 'motoboy', label: 'Motoboy (mesmo dia)' },
          { value: 'correio', label: 'Correio', disabled: true },
        ]}
      />
    </div>
  );
}
