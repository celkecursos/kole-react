import { Stat, StatGroup } from '../../../../src';

export default function Exemplo() {
  return (
    // Stats = the grid of dashboard cards
    <StatGroup>
      <Stat
        label="Vendas do mês"
        value="R$ 184,2 mil"
        icon="chart-line"
        color="var(--info-solid)"
        change={12}
        trend={[120, 132, 128, 150, 162, 158, 184]}
      />
      <Stat label="Pedidos abertos" value={37} icon="shopping-cart" color="var(--success-solid)" href="#/docs/componentes/tabela" />
      {/* goodChange="low": going down is good (cancellations, lead time) */}
      <Stat label="Cancelamentos" value="2,1%" icon="circle-x" color="var(--danger-solid)" change={-0.4} goodChange="low" />
      <Stat label="Ticket médio" value="" icon="wallet" loading />
    </StatGroup>
  );
}
