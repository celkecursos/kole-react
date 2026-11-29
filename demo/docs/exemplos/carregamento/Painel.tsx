import { Spinner, Stat, StatGroup } from '../../../../src';

export default function Example() {
  return (
    <div className="demo-pilha">
      {/* each card loads on its own: the panel appears little by little */}
      <StatGroup>
        <Stat label="Vendas do mês" value="R$ 184,2 mil" icon="chart-line" color="var(--info-solid)" />
        <Stat label="Ticket médio" value="" icon="wallet" loading />
      </StatGroup>
      {/* spinner: a small piece, when the shape can't be predicted */}
      <div className="demo-linha" style={{ alignItems: 'center' }}>
        <Spinner size="small" label="Sincronizando com o estoque" showLabel />
      </div>
    </div>
  );
}
