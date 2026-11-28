import { useState } from 'react';
import { Alert, Button } from '../../../../src';

export default function Exemplo() {
  const [visivel, setVisivel] = useState(true);

  return (
    <div className="demo-pilha-p">
      <Alert
        severity="warning"
        title="Assinatura vencendo"
        message="Renove até sexta para não perder o acesso."
        actions={<Button label="Renovar" severity="warning" size="small" />}
        dismissible
      />
      {visivel ? (
        <Alert severity="info" message="Controlado pelo app: o × chama onClose." onClose={() => setVisivel(false)} />
      ) : (
        <Button label="Mostrar o alerta de novo" appearance="text" onClick={() => setVisivel(true)} />
      )}
    </div>
  );
}
