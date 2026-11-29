import { useState } from 'react';
import { Button } from '../../../../src';

export default function Example() {
  const [saving, setSaving] = useState(false);
  const [favorite, setFavorite] = useState(false);

  const save = () => {
    setSaving(true);
    setTimeout(() => setSaving(false), 1500);
  };

  return (
    <div className="demo-linha">
      <Button label={saving ? 'Salvando…' : 'Salvar'} loading={saving} onClick={save} />
      <Button label="Desabilitado" disabled />
      <Button
        label="Favorito"
        icon="star"
        appearance="outline"
        pressed={favorite}
        onClick={() => setFavorite((f) => !f)}
      />
    </div>
  );
}
