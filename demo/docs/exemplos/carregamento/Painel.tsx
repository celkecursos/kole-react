import { Spinner, Stat, StatGroup } from '../../../../src';

export default function Exemplo() {
  return (
    <div className="demo-pilha">
      {/* cada card carrega por conta própria: o painel aparece aos poucos */}
      <StatGroup>
        <Stat label="Vendas do mês" value="R$ 184,2 mil" icon="chart-line" color="var(--info-solid)" />
        <Stat label="Ticket médio" value="" icon="wallet" loading />
      </StatGroup>
      {/* girador: um trecho pequeno, quando não dá para prever o formato */}
      <div className="demo-linha" style={{ alignItems: 'center' }}>
        <Spinner size="small" label="Sincronizando com o estoque" showLabel />
      </div>
    </div>
  );
}
