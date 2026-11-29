import { AvatarGroup } from '../../../../src';

const TEAM = [{ name: 'Ana Souza' }, { name: 'Bruno Lima' }, { name: 'Carla Mendes' }, { name: 'Diego Rocha' }, { name: 'Elisa Prado' }];

export default function Example() {
  return (
    <div className="demo-linha">
      <AvatarGroup people={TEAM} />
      <AvatarGroup people={TEAM} max={4} size="2.25rem" label="Membros" />
      <AvatarGroup people={TEAM.slice(0, 2)} size="1.5rem" />
    </div>
  );
}
