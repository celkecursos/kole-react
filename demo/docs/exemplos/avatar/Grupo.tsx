import { AvatarGroup } from '../../../../src';

const EQUIPE = [{ name: 'Ana Souza' }, { name: 'Bruno Lima' }, { name: 'Carla Mendes' }, { name: 'Diego Rocha' }, { name: 'Elisa Prado' }];

export default function Exemplo() {
  return (
    <div className="demo-linha">
      <AvatarGroup people={EQUIPE} />
      <AvatarGroup people={EQUIPE} max={4} size="2.25rem" label="Membros" />
      <AvatarGroup people={EQUIPE.slice(0, 2)} size="1.5rem" />
    </div>
  );
}
