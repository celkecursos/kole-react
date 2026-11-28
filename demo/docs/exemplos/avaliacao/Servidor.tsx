import { useState } from 'react';
import { Rating, useToast } from '../../../../src';

export default function Exemplo() {
  const toast = useToast();
  const [nota, setNota] = useState(0);

  // onChange returning a Promise: the component waits and shows "Saving..."
  const salvar = (v: number) =>
    new Promise<void>((ok) =>
      setTimeout(() => {
        setNota(v);
        toast.success('Nota enviada', `${v} de 5`);
        ok();
      }, 1200),
    );

  return <Rating label="Avalie o atendimento" value={nota} onChange={salvar} busyText="Enviando sua nota..." />;
}
