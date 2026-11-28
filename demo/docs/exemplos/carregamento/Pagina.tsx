import { useState } from 'react';
import { Button, Card, Details, Skeleton } from '../../../../src';

export default function Exemplo() {
  const [carregando, setCarregando] = useState(true);

  // in the app: fetching the page data, on open
  const carregar = () => {
    setCarregando(true);
    setTimeout(() => setCarregando(false), 1500);
  };

  return (
    <div className="demo-pilha-p">
      <Card title="Pedido PED-2026-0042" aria-busy={carregando}>
        {carregando ? (
          // a silhouette with the same shape as the content: the page doesn't jump when the data arrives
          <div className="demo-grade">
            {[0, 1, 2].map((i) => (
              <div key={i} className="demo-pilha-p">
                <Skeleton width="40%" height="0.75rem" />
                <Skeleton width="80%" />
              </div>
            ))}
          </div>
        ) : (
          <div className="demo-grade">
            <Details label="Cliente" value="Mercado Bom Preço" />
            <Details label="Entrega" value="15/11/2026" />
            <Details label="Total" value="R$ 1.250,90" />
          </div>
        )}
      </Card>
      <div className="demo-linha">
        <Button label="Simular a carga (1,5 s)" icon="refresh-cw" appearance="text" onClick={carregar} />
      </div>
    </div>
  );
}
