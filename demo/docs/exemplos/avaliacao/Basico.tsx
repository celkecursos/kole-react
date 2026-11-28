import { useState } from 'react';
import { Rating } from '../../../../src';

export default function Exemplo() {
  const [nota, setNota] = useState(4);
  const [meia, setMeia] = useState(3.5);

  return (
    <div className="demo-pilha-p">
      <Rating label="Avalie a entrega" value={nota} onChange={setNota} messages={['Ruim', 'Fraca', 'Boa', 'Muito boa', 'Excelente']} />
      <Rating label="Meias estrelas" value={meia} onChange={setMeia} step={0.5} clearable />
      <Rating label="Favoritos" icon="heart" value={3} onChange={() => undefined} size="small" />
      {/* read only: accepts fractions and another maximum */}
      <Rating label="Nota do fornecedor" value={7.5} max={10} readOnly />
    </div>
  );
}
