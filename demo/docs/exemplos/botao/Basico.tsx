import { Button, useToast } from '../../../../src';

export default function Exemplo() {
  const toast = useToast();
  return <Button label="Salvar" onClick={() => toast.success('Salvo')} />;
}
