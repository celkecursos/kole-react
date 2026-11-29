import { Button, useConfirm, useToast } from '../../../../src';

export default function Example() {
  const confirm = useConfirm();
  const toast = useToast();

  // each call returns a Promise: true (accepted) or false (declined/closed)
  const send = async () => {
    const ok = await confirm({ title: 'Enviar pedido?', message: 'O cliente recebe a confirmação por e-mail.', acceptLabel: 'Enviar' });
    if (ok) toast.success('Pedido enviado');
  };

  const remove = async () => {
    const ok = await confirm.remove({ title: 'Excluir pedido?', message: 'O pedido PED-2026-0042 será removido definitivamente.' });
    if (ok) toast.success('Pedido excluído');
  };

  const notify = () => confirm.notify({ title: 'Limite atingido', message: 'Este plano permite até 5 usuários.', severity: 'warning' });

  return (
    <div className="demo-linha">
      <Button label="Confirmar" onClick={send} />
      <Button label="Remover" severity="danger" appearance="outline" onClick={remove} />
      <Button label="Só avisar" severity="warning" appearance="outline" onClick={notify} />
    </div>
  );
}
