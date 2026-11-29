import { useState } from 'react';
import { Rating, useToast } from '../../../../src';

export default function Example() {
  const toast = useToast();
  const [note, setNote] = useState(0);

  // onChange returning a Promise: the component waits and shows "Saving..."
  const save = (v: number) =>
    new Promise<void>((ok) =>
      setTimeout(() => {
        setNote(v);
        toast.success('Nota enviada', `${v} de 5`);
        ok();
      }, 1200),
    );

  return <Rating label="Avalie o atendimento" value={note} onChange={save} busyText="Enviando sua nota..." />;
}
