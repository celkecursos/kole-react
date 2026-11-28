import { Alert } from '../../../../src';

export default function Exemplo() {
  return (
    <div className="demo-pilha-p">
      <Alert severity="info" message="A importação roda à noite e termina até as 6h." />
      <Alert severity="success" title="Pedido enviado" message="O cliente recebe o aviso por e-mail." />
      <Alert severity="warning" message="O certificado digital vence em 12 dias." />
      <Alert severity="danger" title="Falha ao salvar" message="Confira os campos destacados e tente de novo." />
    </div>
  );
}
