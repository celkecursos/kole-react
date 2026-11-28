import { useState } from 'react';
import { Button, Card } from '../../../../src';

export default function Exemplo() {
  const [visivel, setVisivel] = useState(true);

  return (
    <div className="demo-grade-2">
      {/* collapsible and fullScreen: buttons in the header */}
      <Card title="Vendas por vendedor" collapsible fullScreen>
        Ana: R$ 12,4 mil · Carlos: R$ 9,8 mil · Beatriz: R$ 7,1 mil
      </Card>
      {visivel ? (
        <Card title="Dica do sistema" color="info" dismissible onClose={() => setVisivel(false)}>
          Use Ctrl K para buscar qualquer página.
        </Card>
      ) : (
        <Button label="Mostrar a dica de novo" appearance="text" onClick={() => setVisivel(true)} />
      )}
    </div>
  );
}
