import { Welcome, Button } from '../../../../src';

export default function Exemplo() {
  return (
    // a saudação (bom dia, boa tarde, boa noite) segue a hora; o último acesso vira "há 26 h"
    <Welcome name="Gabrielly Ribeiro da Silva" role="Gerente comercial" initials="Comercial" lastAccess={new Date(Date.now() - 26 * 3600 * 1000)}>
      <Button label="Novo pedido" icon="plus" />
    </Welcome>
  );
}
