import { Button } from '../../../../src';

export default function Exemplo() {
  return (
    <div className="demo-linha">
      <Button label="Pequeno" size="small" />
      <Button label="Médio" />
      <Button label="Grande" size="large" />
      <Button label="Retângulo" format="rectangle" />
    </div>
  );
}
