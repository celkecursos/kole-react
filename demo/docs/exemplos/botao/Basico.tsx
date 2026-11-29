import { Button, useToast } from '../../../../src';

export default function Example() {
  const toast = useToast();
  return <Button label="Salvar" onClick={() => toast.success('Salvo')} />;
}
