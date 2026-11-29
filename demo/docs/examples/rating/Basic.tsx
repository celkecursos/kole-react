import { useState } from 'react';
import { Rating } from '../../../../src';

export default function Example() {
  const [note, setNote] = useState(4);
  const [half, setHalf] = useState(3.5);

  return (
    <div className="demo-stack-p">
      <Rating label="Avalie a entrega" value={note} onChange={setNote} messages={['Ruim', 'Fraca', 'Boa', 'Muito boa', 'Excelente']} />
      <Rating label="Meias estrelas" value={half} onChange={setHalf} step={0.5} clearable />
      <Rating label="Favoritos" icon="heart" value={3} onChange={() => undefined} size="small" />
      {/* read only: accepts fractions and another maximum */}
      <Rating label="Nota do fornecedor" value={7.5} max={10} readOnly />
    </div>
  );
}
