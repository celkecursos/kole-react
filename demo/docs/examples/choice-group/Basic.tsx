import { useState } from 'react';
import { ChoiceGroup } from '../../../../src';

export default function Example() {
  const [period, setPeriod] = useState<string | null>('month');
  const [delivery, setDelivery] = useState<string | null>(null);

  return (
    <div className="demo-grid-2">
      <ChoiceGroup
        label="Período"
        value={period}
        onChange={setPeriod}
        options={[
          { value: 'day', label: 'Dia' },
          { value: 'week', label: 'Semana' },
          { value: 'month', label: 'Mês' },
        ]}
      />
      <ChoiceGroup
        label="Entrega"
        appearance="radio"
        required
        value={delivery}
        onChange={setDelivery}
        options={[
          { value: 'pickup', label: 'Retirar na loja' },
          { value: 'courier', label: 'Motoboy (mesmo dia)' },
          { value: 'mail', label: 'Correio', disabled: true },
        ]}
      />
    </div>
  );
}
