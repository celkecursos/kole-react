import { useState } from 'react';
import { TextareaField } from '../../../../src';

export default function Example() {
  const [notes, setNotes] = useState('Entregar no período da manhã.');

  return (
    <div className="demo-grade-2">
      {/* with maxLength, the counter shows what's left */}
      <TextareaField label="Observações" maxLength={200} rows={4} value={notes} onChange={setNotes} tooltip="Aparece na nota de entrega." />
      <TextareaField label="Motivo do cancelamento" required rows={4} value="" error="Informe o motivo." />
    </div>
  );
}
