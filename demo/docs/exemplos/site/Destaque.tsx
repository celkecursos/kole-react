import { Button, HeroSection } from '../../../../src';

export default function Exemplo() {
  return (
    <HeroSection
      eyebrow="Gestão comercial"
      title="Venda mais com menos planilha"
      highlight="menos planilha"
      description="Pedidos, estoque e clientes num só lugar, do balcão ao celular."
    >
      {/* children: the actions, below the description */}
      <div className="demo-linha">
        <Button label="Começar grátis" severity="accent" />
        <Button label="Ver planos" appearance="outline" />
      </div>
    </HeroSection>
  );
}
