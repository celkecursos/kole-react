import { Alert } from '../../../../src';

export default function Example() {
  return (
    <div className="demo-stack-p">
      <Alert severity="primary" appearance="solid" message="Sólido: fundo cheio." />
      <Alert severity="primary" appearance="outline" message="Contorno: só a borda." />
      <Alert severity="accent" appearance="accent" message="Destaque: fundo neutro com filete lateral." />
      <Alert severity="success" appearance="band" title="Faixa" message="O título fica numa faixa sólida sobre o texto." />
    </div>
  );
}
