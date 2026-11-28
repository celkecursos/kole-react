import { Button, useToast } from '../../../../src';

export default function Exemplo() {
  const toast = useToast();

  return (
    <div className="demo-linha">
      <Button label="Sucesso" severity="success" onClick={() => toast.success('Pedido salvo', 'PED-2026-0042')} />
      <Button label="Informação" severity="info" onClick={() => toast.info('Importação agendada', 'Começa às 22h.')} />
      <Button label="Atenção" severity="warning" onClick={() => toast.warning('Estoque baixo', '3 produtos abaixo do mínimo.')} />
      <Button label="Erro" severity="danger" onClick={() => toast.danger('Falha ao enviar', 'Tente de novo em instantes.')} />
    </div>
  );
}
