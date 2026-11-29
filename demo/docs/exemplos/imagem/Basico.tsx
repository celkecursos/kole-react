import { Figure, Image } from '../../../../src';
import { scene } from '../card/cena';

export default function Example() {
  return (
    <div className="demo-grade-2">
      <Image src={scene('#9cc3f5', '#2f7d4f')} alt="Campo verde sob céu azul" corners="rounded" ratio="16 / 9" />
      <Figure
        src={scene('#f5b49c', '#7d4f2f')}
        alt="Morros ao entardecer"
        legend="Depósito de Ponta Grossa, inaugurado em 2026."
        ratio="16 / 9"
      />
      <Image src={scene('#b9a5f5', '#4f2f7d')} alt="Miniatura" thumbnail width="8rem" />
      <Image src={scene('#9cf5d8', '#2f7d6a')} alt="Recorte em círculo" corners="circle" width="8rem" ratio="1" />
    </div>
  );
}
