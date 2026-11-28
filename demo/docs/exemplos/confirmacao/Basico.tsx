import { Button, useConfirm, useToast } from '../../../../src';

export default function Exemplo() {
  const confirmar = useConfirm();
  const toast = useToast();

  // cada chamada devolve uma Promise: true (aceitou) ou false (recusou/fechou)
  const enviar = async () => {
    const ok = await confirmar({ title: 'Enviar pedido?', message: 'O cliente recebe a confirmação por e-mail.', acceptLabel: 'Enviar' });
    if (ok) toast.success('Pedido enviado');
  };

  const excluir = async () => {
    const ok = await confirmar.remove({ title: 'Excluir pedido?', message: 'O pedido PED-2026-0042 será removido definitivamente.' });
    if (ok) toast.success('Pedido excluído');
  };

  const avisar = () => confirmar.notify({ title: 'Limite atingido', message: 'Este plano permite até 5 usuários.', severity: 'warning' });

  return (
    <div className="demo-linha">
      <Button label="Confirmar" onClick={enviar} />
      <Button label="Remover" severity="danger" appearance="outline" onClick={excluir} />
      <Button label="Só avisar" severity="warning" appearance="outline" onClick={avisar} />
    </div>
  );
}
