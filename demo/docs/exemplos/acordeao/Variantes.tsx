import { Accordion, AccordionItem } from '../../../../src';

export default function Example() {
  return (
    <div className="demo-grade-2">
      {/* multiple: several open at the same time */}
      <Accordion multiple variant="soft" color="primary" separated icon="more">
        <AccordionItem value="a" title="Dados gerais">Nome, CNPJ e contato.</AccordionItem>
        <AccordionItem value="b" title="Endereço">Rua, número e cidade.</AccordionItem>
      </Accordion>
      <Accordion variant="outline" iconPosition="start">
        <AccordionItem value="a" title="Primeira seção">Conteúdo da primeira seção.</AccordionItem>
        <AccordionItem value="b" title="Indisponível" disabled>—</AccordionItem>
      </Accordion>
    </div>
  );
}
