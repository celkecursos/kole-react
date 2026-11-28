import { SectionHeader, FeatureCard, StatsBar, SiteSection } from '../../../../src';

export default function Exemplo() {
  return (
    <SiteSection background="surface" spacing="compact" label="Recursos">
      <SectionHeader eyebrow="Recursos" title="Tudo o que a loja precisa" align="center" />
      <div className="demo-grade">
        <FeatureCard icon="shopping-cart" title="Pedidos">
          Do orçamento à entrega, com aviso ao cliente.
        </FeatureCard>
        <FeatureCard icon="package" title="Estoque">
          Mínimo por produto e alerta de reposição.
        </FeatureCard>
        <FeatureCard icon="chart-line" title="Relatórios">
          Faturamento e ticket médio em tempo real.
        </FeatureCard>
      </div>
      <StatsBar
        label="Números da plataforma"
        appearance="cards"
        items={[
          { value: '12', suffix: 'mil', label: 'lojas ativas' },
          { value: '98', suffix: '%', label: 'de clientes satisfeitos' },
          { value: '24', suffix: 'h', label: 'de suporte por dia' },
        ]}
      />
    </SiteSection>
  );
}
