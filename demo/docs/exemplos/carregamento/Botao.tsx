import { useState } from 'react';
import { RowAction, Button } from '../../../../src';

export default function Example() {
  const [sending, setSending] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const simulate = (run: (v: boolean) => void) => {
    run(true);
    setTimeout(() => run(false), 1500);
  };

  return (
    <div className="demo-linha">
      {/* the button stays focusable and refuses repeated clicks */}
      <Button label={sending ? 'Enviando…' : 'Enviar pedido'} icon="send" loading={sending} onClick={() => simulate(setSending)} />
      <RowAction icon="download" label="Baixar nota" severity="primary" loading={downloading} onClick={() => simulate(setDownloading)} />
    </div>
  );
}
