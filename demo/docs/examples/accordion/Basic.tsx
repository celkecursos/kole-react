import { Accordion, AccordionItem } from '../../../../src';

export default function Example() {
  return (
    <Accordion defaultOpenItems={['prazo']}>
      <AccordionItem value="prazo" title="Qual o prazo de entrega?" icon="truck">
        Pedidos pagos até as 14h saem no mesmo dia; depois disso, no dia útil seguinte.
      </AccordionItem>
      <AccordionItem value="troca" title="Como faço uma troca?" icon="rotate-cw">
        Em até 7 dias corridos após o recebimento, com a nota fiscal.
      </AccordionItem>
      <AccordionItem value="pagamento" title="Quais formas de pagamento?" icon="wallet">
        Pix, boleto e cartão de crédito em até 6 vezes.
      </AccordionItem>
    </Accordion>
  );
}
