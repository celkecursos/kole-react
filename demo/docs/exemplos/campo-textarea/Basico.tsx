import { useState } from 'react';
import { TextareaField } from '../../../../src';

export default function Exemplo() {
  const [obs, setObs] = useState('Entregar no período da manhã.');

  return (
    <div className="demo-grade-2">
      {/* com maxLength, o contador mostra o que falta */}
      <TextareaField label="Observações" maxLength={200} rows={4} value={obs} onChange={setObs} tooltip="Aparece na nota de entrega." />
      <TextareaField label="Motivo do cancelamento" required rows={4} value="" error="Informe o motivo." />
    </div>
  );
}
