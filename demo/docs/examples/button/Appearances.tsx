import { Button } from '../../../../src';

export default function Example() {
  return (
    <div className="demo-line">
      <Button label="Sólido" />
      <Button label="Suave" appearance="soft" />
      <Button label="Contorno" appearance="outline" />
      <Button label="Fantasma" appearance="ghost" />
      <Button label="Gradiente" appearance="gradient" />
      <Button label="Texto" appearance="text" />
    </div>
  );
}
