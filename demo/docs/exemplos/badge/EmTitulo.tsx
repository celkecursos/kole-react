import { Badge, Button } from '../../../../src';

export default function Exemplo() {
  return (
    <div className="demo-pilha-p">
      <h3 style={{ margin: 0 }}>
        Relatórios <Badge label="Novo" color="accent" size="inherit" />
      </h3>
      <div className="demo-linha">
        {/* `inverso` = badge claro dentro de um botão sólido da mesma cor */}
        <Button label="Mensagens">
          Mensagens <Badge label="4" appearance="inverse" />
        </Button>
      </div>
    </div>
  );
}
