import { Badge } from '../../../../src';

export default function Exemplo() {
  return (
    <div className="demo-pilha-p">
      <div className="demo-linha">
        <Badge label="Sólido" color="success" />
        <Badge label="Suave" color="success" appearance="soft" />
        <Badge label="Contorno" color="success" appearance="outline" />
        <Badge label="Gradiente" color="success" appearance="gradient" />
      </div>
      <div className="demo-linha">
        <Badge label="Pílula" format="pill" />
        <Badge label="Com ícone" icon="star" color="accent" appearance="soft" format="pill" />
        <Badge label="Médio" size="medium" color="info" />
      </div>
    </div>
  );
}
