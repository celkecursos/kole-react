import { Quote } from '../../../../src';

export default function Example() {
  return (
    <div className="demo-pilha">
      <Quote author="Equipe de logística" source="Manual de entregas, 2026">
        Pedido pago até as 14h sai no mesmo dia; depois disso, no dia útil seguinte.
      </Quote>
      <Quote appearance="card" color="accent" icon="triangle-alert" author="Financeiro">
        Descontos acima de 15% precisam de aprovação do gerente.
      </Quote>
    </div>
  );
}
