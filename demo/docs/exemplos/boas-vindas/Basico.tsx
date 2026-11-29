import { Welcome, Button } from '../../../../src';

export default function Example() {
  return (
    // the greeting (good morning, afternoon, evening) follows the time; the last access becomes "26 h ago"
    <Welcome name="Gabrielly Ribeiro da Silva" role="Gerente comercial" initials="Comercial" lastAccess={new Date(Date.now() - 26 * 3600 * 1000)}>
      <Button label="Novo pedido" icon="plus" />
    </Welcome>
  );
}
