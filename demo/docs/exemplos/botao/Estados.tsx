import { useState } from 'react';
import { Button } from '../../../../src';

export default function Exemplo() {
  const [salvando, setSalvando] = useState(false);
  const [favorito, setFavorito] = useState(false);

  const salvar = () => {
    setSalvando(true);
    setTimeout(() => setSalvando(false), 1500);
  };

  return (
    <div className="demo-linha">
      <Button label={salvando ? 'Salvando…' : 'Salvar'} loading={salvando} onClick={salvar} />
      <Button label="Desabilitado" disabled />
      <Button
        label="Favorito"
        icon="star"
        appearance="outline"
        pressed={favorito}
        onClick={() => setFavorito((f) => !f)}
      />
    </div>
  );
}
