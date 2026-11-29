import { Badge } from '../../../../src';

export default function Example() {
  return (
    <div className="demo-stack-p">
      <div className="demo-line">
        <Badge label="Sólido" color="success" />
        <Badge label="Suave" color="success" appearance="soft" />
        <Badge label="Contorno" color="success" appearance="outline" />
        <Badge label="Gradiente" color="success" appearance="gradient" />
      </div>
      <div className="demo-line">
        <Badge label="Pílula" format="pill" />
        <Badge label="Com ícone" icon="star" color="accent" appearance="soft" format="pill" />
        <Badge label="Médio" size="medium" color="info" />
      </div>
    </div>
  );
}
