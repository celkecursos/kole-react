import { Avatar, WithBadge } from '../../../../src';

const photo = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" fill="#13795b"/><circle cx="48" cy="38" r="18" fill="#fff" fill-opacity=".85"/><rect x="18" y="62" width="60" height="40" rx="20" fill="#fff" fill-opacity=".85"/></svg>')}`;

export default function Example() {
  return (
    <div className="demo-linha">
      <Avatar name="Ana Paula Souza" photo={photo} />
      {/* no photo: the name's initials */}
      <Avatar name="Carlos Lima" />
      <Avatar name="Beatriz Rocha" tone="dark" />
      <Avatar name="Loja Centro" format="square" size="3rem" />
      <WithBadge content={5} description="5 mensagens não lidas">
        <Avatar name="Diego Alves" />
      </WithBadge>
      <WithBadge dot color="success" position="bottom-right" description="Online">
        <Avatar name="Elisa Martins" photo={photo} />
      </WithBadge>
    </div>
  );
}
