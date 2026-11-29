import { useState } from 'react';
import { Alert, Button } from '../../../../src';

export default function Example() {
  const [visible, setVisible] = useState(true);

  return (
    <div className="demo-pilha-p">
      <Alert
        severity="warning"
        title="Assinatura vencendo"
        message="Renove até sexta para não perder o acesso."
        actions={<Button label="Renovar" severity="warning" size="small" />}
        dismissible
      />
      {visible ? (
        <Alert severity="info" message="Controlado pelo app: o × chama onClose." onClose={() => setVisible(false)} />
      ) : (
        <Button label="Mostrar o alerta de novo" appearance="text" onClick={() => setVisible(true)} />
      )}
    </div>
  );
}
