import { Button } from '../../../../src';

export default function Exemplo() {
  return (
    <div className="demo-linha">
      <Button label="Principal" />
      <Button label="Secundário" severity="secondary" />
      <Button label="Destaque" severity="accent" />
      <Button label="Sucesso" severity="success" />
      <Button label="Atenção" severity="warning" />
      <Button label="Erro" severity="danger" />
      <Button label="Info" severity="info" />
      <Button label="Escuro" severity="dark" />
    </div>
  );
}
