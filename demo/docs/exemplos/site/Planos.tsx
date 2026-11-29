import { Button, TestimonialCard, PricingCard, CtaBanner } from '../../../../src';

export default function Example() {
  return (
    <div className="demo-pilha">
      <div className="demo-grade-2">
        <PricingCard name="Essencial" price="49" period="/mês" items={['1 loja', 'Até 3 usuários', 'Pedidos e estoque']} action={<Button label="Assinar" appearance="outline" block />} />
        <PricingCard
          name="Completo"
          description="Para quem tem mais de uma loja."
          price="99"
          period="/mês"
          featured
          items={['Lojas ilimitadas', 'Usuários ilimitados', 'Relatórios e integrações']}
          action={<Button label="Assinar" severity="accent" block />}
        />
      </div>
      <TestimonialCard name="Marta Oliveira" role="Dona do Empório Sabor" text="Fechamos o caixa em 10 minutos, não mais em uma hora." rating={5} />
      <CtaBanner title="Pronto para começar?" description="Teste grátis por 14 dias, sem cartão." actions={<Button label="Criar conta" severity="accent" />} />
    </div>
  );
}
